'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import MpfSelect from './MpfSelect';
import {
  HERO_TABS,
  HERO_LOCATIONS,
  HERO_RESIDENTIAL_SUBTYPES,
  HERO_COMMERCIAL_SUBTYPES,
  HERO_BUDGETS,
  asset,
} from '../data/mpfData';
import { computeHeroAvailableSubtypes } from '../data/mpfLiveAdapters';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { runHeroAnimations } from '../animations/heroAnimations';
import { useSiteData } from '@/app/_global_components/contexts/SiteDataContext';
import {
  buildSmartSearchSuggestions,
  parseSmartSearchQuery,
} from '@/app/_global_components/smartSearchParser';
import { formatNoidaExtensionText } from '@/lib/slimSiteCatalog';

const SUGGESTION_DEBOUNCE_MS = 350;

const SUGGESTION_KIND_LABELS = {
  intent: 'Search',
  project: 'Project',
  city: 'City',
  builder: 'Builder',
  locality: 'Area',
};

function normalizeSubtypeQueryToken(parsed) {
  if (!parsed) return '';
  if (parsed.configType) {
    if (parsed.configType === 'food-court') return 'food court';
    if (parsed.configType === 'sco-plots') return 'sco plots';
    return parsed.configType;
  }
  if (parsed.bhkType) {
    const bhk = String(parsed.bhkType).toLowerCase().trim();
    if (bhk === '1 rk') return '1 rk';
    if (bhk === 'plots') return 'plots';
    if (bhk === 'villa') return 'villa';
    return bhk;
  }
  return '';
}

function stripCapturedIntentTokens(rawQuery, parsed) {
  let out = String(rawQuery || '').trim();
  if (!out || !parsed) return out;
  if (parsed.cityName) {
    out = out.replace(new RegExp(`\\b${parsed.cityName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi'), ' ');
  }
  if (parsed.bhkType) {
    out = out.replace(/\b\d+\s*bhk\b|\b1\s*rk\b|\bplots?\b|\bvillas?\b/gi, ' ');
  }
  if (parsed.configLabel) {
    out = out.replace(new RegExp(`\\b${parsed.configLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?\\b`, 'gi'), ' ');
  }
  if (parsed.budget) {
    out = out.replace(
      /\b(?:below|under|upto|up\s*to|above|over|less\s*than|more\s*than)?\s*(?:₹\s*)?\d+(?:\.\d+)?\s*(?:lakh|lakhs|lac|lacs|cr|crore|crores|l)\b/gi,
      ' '
    );
  }
  out = out
    .replace(/\b(?:commercial|residential|new\s*launch(?:es)?|apartments?|flats?|in|at|near|around|to|and)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return out;
}

export default function HeroSection({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchSubmit,
  onOpenContact,
  onOpenPostProperty,
  onOpenProfile,
  savedCount,
  locations = HERO_LOCATIONS,
  availableSubtypes = null,
}) {
  const router = useRouter();
  const {
    cityList = [],
    builderList = [],
    projectTypes: contextProjectTypes = [],
    projectList = [],
    loading: siteDataLoading = false,
    ensureProjectCatalog,
    ensureBuilderList,
  } = useSiteData();

  const locationOptions = useMemo(() => {
    const base = locations?.length ? locations : HERO_LOCATIONS;
    return base;
  }, [locations]);

  const effectiveCities = useMemo(() => {
    if (Array.isArray(cityList) && cityList.length > 0) return cityList;
    return locationOptions
      .filter((loc) => loc && loc !== 'All Locations')
      .map((name, idx) => ({ id: idx + 1, cityName: name }));
  }, [cityList, locationOptions]);

  const [activeTabId, setActiveTabId] = useState(HERO_TABS[0].id);
  const [location, setLocation] = useState(locationOptions[0] || 'All Locations');
  const [propertyType, setPropertyType] = useState('all');
  const [budget, setBudget] = useState(HERO_BUDGETS[0]);
  const [localQuery, setLocalQuery] = useState(searchQuery || '');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [suggestOpen, setSuggestOpen] = useState(false);

  const searchWrapRef = useRef(null);
  const heroRef = useScrollAnimation((el) => runHeroAnimations(el), []);

  const liveSubtypes = useMemo(() => {
    if (Array.isArray(projectList) && projectList.length > 0) {
      return computeHeroAvailableSubtypes(projectList);
    }
    return availableSubtypes;
  }, [projectList, availableSubtypes]);

  const typeOptions = useMemo(() => {
    if (activeTabId === 'commercial') {
      const allowed = liveSubtypes?.commercial?.length ? new Set(liveSubtypes.commercial) : null;
      const items = allowed
        ? HERO_COMMERCIAL_SUBTYPES.filter((opt) => allowed.has(opt.value))
        : HERO_COMMERCIAL_SUBTYPES;
      return [{ value: 'all', label: 'All Commercial' }, ...items];
    }

    if (activeTabId === 'plots') {
      const allowed = liveSubtypes?.plots?.length ? new Set(liveSubtypes.plots) : null;
      const plotItems = [
        HERO_RESIDENTIAL_SUBTYPES.find((o) => o.value === 'plots'),
        HERO_COMMERCIAL_SUBTYPES.find((o) => o.value === 'sco plots'),
      ].filter((opt) => opt && (!allowed || allowed.has(opt.value)));
      return [{ value: 'all', label: 'All Plots / Land' }, ...plotItems];
    }

    if (activeTabId === 'new-launch') {
      const allowed = liveSubtypes?.newLaunch?.length ? new Set(liveSubtypes.newLaunch) : null;
      const combined = [...HERO_RESIDENTIAL_SUBTYPES, ...HERO_COMMERCIAL_SUBTYPES];
      const items = allowed
        ? combined.filter((opt) => allowed.has(opt.value))
        : HERO_RESIDENTIAL_SUBTYPES;
      return [{ value: 'all', label: 'All New Launches' }, ...items];
    }

    const allowed = liveSubtypes?.residential?.length ? new Set(liveSubtypes.residential) : null;
    const items = allowed
      ? HERO_RESIDENTIAL_SUBTYPES.filter((opt) => allowed.has(opt.value))
      : HERO_RESIDENTIAL_SUBTYPES;
    return [{ value: 'all', label: 'All Residential' }, ...items];
  }, [activeTabId, liveSubtypes]);

  const trimmedQuery = localQuery.trim();

  // Debounce suggestions for queries longer than 1 character (>= 2 chars)
  useEffect(() => {
    if (trimmedQuery.length < 2) {
      setDebouncedQuery('');
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setDebouncedQuery(trimmedQuery);
    }, SUGGESTION_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [trimmedQuery]);

  // Close suggestions dropdown on outside click or Escape
  useEffect(() => {
    if (!suggestOpen) return undefined;
    const onPointerDown = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setSuggestOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSuggestOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown, { passive: true });
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [suggestOpen]);

  const warmCatalog = () => {
    ensureProjectCatalog?.().catch(() => {});
    ensureBuilderList?.().catch(() => {});
  };

  const isDebouncingOrLoading =
    suggestOpen &&
    trimmedQuery.length >= 2 &&
    (trimmedQuery !== debouncedQuery || (siteDataLoading && !projectList.length));

  const suggestions = useMemo(() => {
    if (debouncedQuery.length < 2) return [];
    return buildSmartSearchSuggestions(debouncedQuery, {
      projectList,
      cities: effectiveCities,
      builderList,
      projectTypes: contextProjectTypes,
      limit: 8,
    });
  }, [debouncedQuery, projectList, effectiveCities, builderList, contextProjectTypes]);

  const handleTabClick = (tab) => {
    setActiveTabId(tab.id);
    setPropertyType('all');
    if (onSelectCategory) onSelectCategory(tab.filter);
  };

  const buildProjectsFilterUrl = ({
    tabId = activeTabId,
    nextLocation = location,
    nextType = propertyType,
    nextBudget = budget,
    nextQuery = localQuery.trim(),
  } = {}) => {
    const params = new URLSearchParams();
    const activeTab = HERO_TABS.find((t) => t.id === tabId) || HERO_TABS[0];
    const parsed = nextQuery
      ? parseSmartSearchQuery(nextQuery, {
          cities: effectiveCities,
          projectTypes: contextProjectTypes,
        })
      : null;

    let category = activeTab.category;
    if (nextType === 'sco plots') {
      category = 'commercial';
    } else if (parsed?.quickTab === 'Commercial') {
      category = 'commercial';
    } else if (parsed?.quickTab === 'New Launched') {
      category = 'new-launch';
    }
    if (category && category !== 'all') {
      params.set('category', category);
    }

    const effectiveCity =
      nextLocation && nextLocation !== 'All Locations'
        ? nextLocation
        : parsed?.cityName
          ? formatNoidaExtensionText(parsed.cityName)
          : '';
    if (effectiveCity) {
      params.set('city', effectiveCity);
    }

    let effectiveConfig = nextType && nextType !== 'all' ? nextType : '';
    if (!effectiveConfig && tabId === 'plots') {
      effectiveConfig = 'plots';
    } else if (!effectiveConfig) {
      effectiveConfig = normalizeSubtypeQueryToken(parsed);
    }
    if (effectiveConfig) {
      params.set('config', effectiveConfig);
    }

    const effectiveBudget =
      nextBudget && nextBudget !== 'All Budgets'
        ? nextBudget
        : parsed?.budget || '';
    if (effectiveBudget) {
      params.set('budget', effectiveBudget);
    }

    if (nextQuery) {
      const residual = parsed ? stripCapturedIntentTokens(nextQuery, parsed) : nextQuery;
      const finalSearch = residual || (!effectiveCity && !effectiveConfig && !effectiveBudget ? nextQuery : '');
      if (finalSearch) {
        params.set('search', finalSearch);
      }
    }

    const qs = params.toString();
    return qs ? `/mpf/projects?${qs}` : '/mpf/projects';
  };

  const handleSearchForm = (e) => {
    e.preventDefault();
    setSuggestOpen(false);
    onSearchSubmit?.({
      query: localQuery.trim(),
      location,
      propertyType,
      budget,
      category: selectedCategory,
    });
    router.push(buildProjectsFilterUrl());
  };

  const handleSuggestionSelect = (suggestion) => {
    setSuggestOpen(false);
    if (!suggestion) return;

    const label = String(suggestion.label || '').trim();
    setLocalQuery(label);
    setDebouncedQuery(label);

    if (suggestion.kind === 'city') {
      const cityLabel = formatNoidaExtensionText(
        String(suggestion.item?.cityName || label).trim()
      );
      const matchedOpt = locationOptions.find(
        (loc) => loc.toLowerCase() === cityLabel.toLowerCase()
      );
      if (matchedOpt) {
        setLocation(matchedOpt);
      }
      return;
    }

    if (suggestion.kind === 'locality') {
      const cityName = formatNoidaExtensionText(String(suggestion.item?.cityName || '').trim());
      if (cityName) {
        const matchedOpt = locationOptions.find(
          (loc) => loc.toLowerCase() === cityName.toLowerCase()
        );
        if (matchedOpt) {
          setLocation(matchedOpt);
        }
      }
      return;
    }

    if (suggestion.kind === 'project') {
      const pType = String(suggestion.item?.propertyTypeName || '').toLowerCase();
      if (pType.includes('commercial')) {
        setActiveTabId('commercial');
        setPropertyType('all');
        onSelectCategory?.('Commercial');
      } else if (pType.includes('residential')) {
        setActiveTabId('residential');
        setPropertyType('all');
        onSelectCategory?.('Residential');
      }
      return;
    }

    if (suggestion.kind === 'intent') {
      const parsed = suggestion.parsed || {};
      if (parsed.quickTab === 'Commercial') {
        setActiveTabId('commercial');
        onSelectCategory?.('Commercial');
      } else if (parsed.quickTab === 'New Launched') {
        setActiveTabId('new-launch');
        onSelectCategory?.('All');
      } else if (parsed.quickTab === 'Plots') {
        setActiveTabId('plots');
        onSelectCategory?.('All');
      } else if (parsed.quickTab === 'Residential') {
        setActiveTabId('residential');
        onSelectCategory?.('Residential');
      }

      if (parsed.cityName) {
        const cityLabel = formatNoidaExtensionText(parsed.cityName);
        const matchedOpt = locationOptions.find(
          (loc) => loc.toLowerCase() === cityLabel.toLowerCase()
        );
        if (matchedOpt) setLocation(matchedOpt);
      }

      const nextSubtype = normalizeSubtypeQueryToken(parsed);
      if (nextSubtype) {
        setPropertyType(nextSubtype);
      }

      if (parsed.budget) {
        const matchedBudget = HERO_BUDGETS.find(
          (b) => b.toLowerCase() === parsed.budget.toLowerCase()
        );
        if (matchedBudget) setBudget(matchedBudget);
      }
    }
  };

  return (
    <section ref={heroRef} className="mpf-hero" id="mpf-hero">
      <div className="mpf-hero-bg" aria-hidden="true">
        <Image
          src={asset('beautiful-view-city-twilight (1).jpg')}
          alt=""
          fill
          sizes="100vw"
          priority
          quality={75}
          className="mpf-hero-bg-img"
        />
        <div className="mpf-hero-scrim" />
      </div>

      <Navbar
        onPostProperty={onOpenPostProperty}
        onOpenContact={onOpenContact}
        onOpenProfile={onOpenProfile}
        savedCount={savedCount}
      />

      <div className="mpf-hero-search-wrap">
        <div className="mpf-container">
          <form className="mpf-hero-search-card" onSubmit={handleSearchForm}>
            <div className="mpf-hero-search-top mpf-hero-stagger">
              <div className="mpf-hero-tabs" role="tablist" aria-label="Property Categories">
                {HERO_TABS.map((tab) => {
                  const isActive = activeTabId === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`mpf-hero-tab ${isActive ? 'mpf-hero-tab--active' : ''}`}
                      onClick={() => handleTabClick(tab)}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="mpf-hero-tab-bg"
                          style={{
                            position: 'absolute',
                            inset: 0,
                            borderRadius: 999,
                            background: 'var(--mpf-green)',
                            zIndex: 0,
                          }}
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        />
                      )}
                      <span style={{ position: 'relative', zIndex: 1 }}>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mpf-rera-badge">
                <img src={asset('9442316a4fff6112.svg')} alt="" width={18} height={18} />
                <span>
                  <strong>RERA check:</strong> registration number on every project
                </span>
              </div>
            </div>

            <div className="mpf-hero-filters-row mpf-hero-stagger">
              <MpfSelect
                label="Location"
                value={location}
                options={locationOptions}
                onChange={setLocation}
              />

              <MpfSelect
                label="Property Type"
                value={propertyType}
                options={typeOptions}
                onChange={setPropertyType}
              />

              <MpfSelect
                label="Budget"
                value={budget}
                options={HERO_BUDGETS}
                onChange={setBudget}
              />

              <button
                type="button"
                className="mpf-quick-action-btn"
                onClick={() => onOpenContact('Book Site Visit')}
              >
                <img src={asset('a766225bc7b1e5ed.svg')} alt="" width={18} height={18} />
                <span>Book Site Visit</span>
              </button>

              <button
                type="button"
                className="mpf-quick-action-btn"
                onClick={() => onOpenContact('Talk to Expert')}
              >
                <img src={asset('d71dd31271f9060d.svg')} alt="" width={18} height={18} />
                <span>Talk to Expert</span>
              </button>
            </div>

            <div className="mpf-hero-search-row mpf-hero-stagger" ref={searchWrapRef}>
              <div className="mpf-search-input-wrap">
                <img src={asset('d636148a6873d915.svg')} alt="" width={18} height={18} />
                <input
                  type="search"
                  role="combobox"
                  value={localQuery}
                  onFocus={() => {
                    warmCatalog();
                    if (localQuery.trim().length >= 2) setSuggestOpen(true);
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    warmCatalog();
                    setLocalQuery(val);
                    setSuggestOpen(val.trim().length >= 2);
                  }}
                  placeholder="Search projects, builders, cities..."
                  aria-label="Search projects, builders, cities"
                  aria-autocomplete="list"
                  aria-controls="mpf-hero-suggest-listbox"
                  aria-expanded={suggestOpen && trimmedQuery.length >= 2}
                />

                {suggestOpen && trimmedQuery.length >= 2 ? (
                  <div
                    id="mpf-hero-suggest-listbox"
                    className="mpf-hero-suggest-menu"
                    role="listbox"
                    aria-label="Search suggestions"
                  >
                    {isDebouncingOrLoading ? (
                      <div className="mpf-hero-suggest-status">Finding matches...</div>
                    ) : suggestions.length > 0 ? (
                      suggestions.map((item, idx) => (
                        <button
                          key={`${item.kind}-${item.label}-${idx}`}
                          type="button"
                          role="option"
                          aria-selected="false"
                          className="mpf-hero-suggest-item"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleSuggestionSelect(item);
                          }}
                        >
                          <div className="mpf-hero-suggest-item__left">
                            <span className="mpf-hero-suggest-item__title">{item.label}</span>
                            {item.meta ? (
                              <span className="mpf-hero-suggest-item__meta">{item.meta}</span>
                            ) : null}
                          </div>
                          <span className="mpf-hero-suggest-item__badge">
                            {SUGGESTION_KIND_LABELS[item.kind] || item.kind}
                          </span>
                        </button>
                      ))
                    ) : (
                      <div className="mpf-hero-suggest-status">
                        No instant suggestions. Press Search to browse all matching projects.
                      </div>
                    )}
                  </div>
                ) : null}
              </div>

              <button type="submit" className="mpf-search-submit-btn">
                <img src={asset('368f4f2177f93347.svg')} alt="" width={17} height={17} />
                <span>Search</span>
              </button>
            </div>
          </form>
        </div>
      </div>

    </section>
  );
}