'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react';
import PropertyCard, { MpfPriceText } from '../PropertyCard';
import MpfSubpageShell from './MpfSubpageShell';
import MpfSubHero from './MpfSubHero';
import { MpfFilterSidebarContent } from './MpfDirectorySidebar';
import MpfDirectoryPagination from './MpfDirectoryPagination';
import MpfCityGuideSection from './MpfCityGuideSection';
import { mapProjectToListingItem } from '../../data/mpfLiveAdapters';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import {
  animateFilterEntrance,
  animateImageMaskReveal,
  animateSectionCards,
} from '../../animations/scrollAnimations';
import { animateParagraphStagger } from '../../animations/textAnimations';
import {
  matchesBudgetRangeForProject,
  parsePriceToCrore,
} from '@/app/_global_components/projectFilterUtils';
import { extractTypesFromProjectConfiguration } from '@/lib/listingFloorValidation';
import { formatNoidaExtensionText } from '@/lib/slimSiteCatalog';
import { removeCityMentionsFromQuery } from '@/app/_global_components/cityAliasUtils';
import { formatListingStatusLabel } from '@/lib/projectCardHelpers';

const GENERAL_BUDGET_PRESETS = [
  { value: 'Under 50 Lakhs*', label: 'Under ₹ 50L*' },
  { value: 'Up to 1Cr*', label: 'Up to ₹ 1 Cr*' },
  { value: '1-3 Cr*', label: '₹ 1 – 3 Cr*' },
  { value: '3-5 Cr*', label: '₹ 3 – 5 Cr*' },
  { value: 'Above 5 Cr*', label: 'Above ₹ 5 Cr*', tag: 'Ultra-Prime', wide: true },
];

const CITY_BUDGET_PRESETS = [
  { value: 'under-25l', label: 'Under ₹ 25L*' },
  { value: '25-50l', label: '₹ 25 – 50L*' },
  { value: '50l-1cr', label: '₹ 50L – 1 Cr*' },
  { value: '1-3 Cr*', label: '₹ 1 – 3 Cr*' },
  { value: 'Above 5 Cr*', label: 'Above ₹ 5 Cr*', tag: 'Ultra-Prime', wide: true },
  { value: 'on-request', label: 'On Request' },
];

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest First' },
];

const COMMERCIAL_PREFERRED_ORDER = [
  'office',
  'shops',
  'sco plots',
  'showroom',
  'food court',
  'kiosk',
  'restaurant',
];

const EMPTY_FILTERS = {
  search: '',
  status: 'all',
  category: 'all',
  maxBudgetLakhs: null,
  budgets: [],
  configurations: [],
  cities: [],
  localities: [],
  propertyTypes: [],
  builders: [],
};

function canonicalConfigToken(rawToken) {
  const clean = String(rawToken || '').toLowerCase().replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean === 'office' || clean === 'offices') return 'office';
  if (clean === 'shop' || clean === 'shops') return 'shops';
  if (clean === 'kiosk' || clean === 'kiosks') return 'kiosk';
  if (clean === 'showroom' || clean === 'showrooms') return 'showroom';
  if (clean === 'restaurant' || clean === 'restaurants') return 'restaurant';
  if (clean === 'food court' || clean === 'food courts') return 'food court';
  if (clean === 'sco plot' || clean === 'sco plots') return 'sco plots';
  if (clean === 'villa' || clean === 'floor' || clean === 'independent floor') return 'villa / floor';
  if (clean === 'plot' || clean === 'plots') return 'plots';
  if (/^\d+\s*rk$/i.test(clean) || clean === 'studio') return '1 rk';
  return clean;
}

function formatConfigDisplay(token) {
  const bhk = token.match(/^(\d+)\s*bhk$/i);
  if (bhk) return `${bhk[1]} BHK`;
  if (token === '1 rk') return '1 RK';
  if (token === 'sco plots') return 'SCO Plots';
  if (token === 'villa / floor') return 'Villa / Floor';
  return token.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function projectConfigTokens(item) {
  const tokens = extractTypesFromProjectConfiguration(item?.rawConfig || item?.spec1 || '');
  return [...new Set(tokens.map(canonicalConfigToken).filter(Boolean))];
}

function matchesSingleBudgetValue(item, budgetVal) {
  if (budgetVal === 'on-request') {
    const cr = parsePriceToCrore(item?.projectPrice);
    return !Number.isFinite(cr) || cr <= 0;
  }
  const cr = parsePriceToCrore(item?.projectPrice);
  if (!Number.isFinite(cr) || cr <= 0) return false;
  if (budgetVal === 'under-25l') return cr <= 0.25;
  if (budgetVal === '25-50l') return cr > 0.25 && cr <= 0.5;
  if (budgetVal === '50l-1cr') return cr > 0.5 && cr <= 1;
  if (budgetVal === 'Under ₹50 L') return cr <= 0.5;
  if (budgetVal === '₹50L – ₹1 Cr') return cr > 0.5 && cr <= 1;
  if (budgetVal === '₹1 Cr – ₹2.5 Cr') return cr >= 1 && cr <= 2.5;
  if (budgetVal === '₹2.5 Cr – ₹5 Cr') return cr > 2.5 && cr <= 5;
  if (budgetVal === '₹5 Cr+') return cr >= 5;
  return matchesBudgetRangeForProject({ projectPrice: item?.projectPrice }, budgetVal);
}

function matchesProjectConfigSelection(item, selectedConfig) {
  const wanted = String(selectedConfig || '').toLowerCase().trim();
  if (!wanted) return true;
  const rawConfig = String(item?.rawConfig || item?.spec1 || '');
  const isComm = String(item?.propertyTypeName || item?.category || '').toLowerCase().includes('commercial');
  if (wanted === 'flat') return !isComm && (/\d+\s*bhk/i.test(rawConfig) || /flat|apartment/i.test(rawConfig));
  if (wanted === 'builder-floor') return /\bbuilder\s*floor\b/i.test(rawConfig);
  if (wanted === 'villa') return /\bvilla\b|\bindependent\s*house\b/i.test(rawConfig);
  if (wanted === 'serviced') return /\bserviced\b/i.test(rawConfig);
  if (wanted === 'farm-house') return /\bfarm\s*house\b/i.test(rawConfig);
  if (wanted === 'plots') return /\bplot(s)?\b|\bland\b/i.test(rawConfig);
  if (wanted === '1rk' || wanted === '1 rk') return /\b1\s*rk\b|\bstudio\b/i.test(rawConfig);
  const tokens = projectConfigTokens(item);
  return tokens.includes(canonicalConfigToken(wanted));
}

function matchesStatusTab(item, statusTab) {
  if (!statusTab || statusTab === 'all') return true;
  const label = formatListingStatusLabel(item?.rawStatus || item?.badge || '').toLowerCase();
  if (statusTab === 'ready') return label.includes('ready');
  if (statusTab === 'new-launch') return label.includes('new launch') || label.includes('pre launch');
  if (statusTab === 'under-construction') return label.includes('under construction');
  return true;
}

function matchesCategoryTab(item, categoryTab) {
  if (!categoryTab || categoryTab === 'all') return true;
  const typeNorm = String(item?.propertyTypeName || item?.category || '').toLowerCase();
  const statusNorm = String(item?.rawStatus || item?.badge || '').toLowerCase();
  if (categoryTab === 'commercial') return typeNorm.includes('commercial');
  if (categoryTab === 'residential') {
    return typeNorm.includes('residential') || (!typeNorm.includes('commercial') && !typeNorm.includes('plot'));
  }
  if (categoryTab === 'new-launch') return statusNorm.includes('new launch') || statusNorm.includes('pre launch');
  return true;
}

function extractLocalityName(item, cityName = '') {
  const raw = String(item?.projectLocality || '').trim() ||
    String(item?.projectAddress || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)[0] ||
    '';
  if (!raw) return '';
  const cleaned = raw.replace(/[-–—]/g, ' ').replace(/\s+/g, ' ').trim();
  const trimmed = cityName ? removeCityMentionsFromQuery(cleaned, cityName) || cleaned : cleaned;
  return formatNoidaExtensionText(trimmed.replace(/[,\s]+$/g, '').trim());
}

export default function MpfProjectsDirectoryClient({
  mode = 'projects',
  pageKey = 'projects',
  heroTitle = 'Projects in India',
  heroSubtitle = '',
  breadcrumbs = [],
  initialProjects = [],
  initialSearch = '',
  initialCategory = 'all',
  initialPropertyType = '',
  initialCity = '',
  initialConfig = '',
  initialBudget = '',
  showCategoryTabs = false,
  searchPlaceholder = 'Search project, city, or builder (e.g. Gurugram, SCO, ACE)...',
  paginationLabel = 'Projects',
  cityData = null,
  cityFaqs = [],
  listingContent = null,
  builderDescription = '',
  builderName = '',
  initialNearbyCatalog = [],
  directoryRows,
}) {
  const normalizedProjects = useMemo(
    () =>
      (Array.isArray(initialProjects) ? initialProjects : [])
        .map((proj, idx) => mapProjectToListingItem(proj, idx))
        .filter(Boolean),
    [initialProjects]
  );

  const [filters, setFilters] = useState(() => ({
    ...EMPTY_FILTERS,
    search: initialSearch || '',
    category: initialCategory || 'all',
    propertyTypes: initialPropertyType ? [initialPropertyType] : [],
    cities: initialCity ? [initialCity] : [],
    configurations: initialConfig ? [canonicalConfigToken(initialConfig)] : [],
    budgets: initialBudget ? [initialBudget] : [],
  }));

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      search: initialSearch || '',
      category: initialCategory || 'all',
      propertyTypes: initialPropertyType ? [initialPropertyType] : [],
      cities: initialCity ? [initialCity] : [],
      configurations: initialConfig ? [canonicalConfigToken(initialConfig)] : [],
      budgets: initialBudget ? [initialBudget] : [],
    }));
    setCurrentPage(1);
  }, [initialSearch, initialCategory, initialPropertyType, initialCity, initialConfig, initialBudget]);
  const [sortBy, setSortBy] = useState('relevance');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [builderDescExpanded, setBuilderDescExpanded] = useState(false);
  const [savedIds, setSavedIds] = useState([]);
  const [comparedIds, setComparedIds] = useState([]);
  const [modalState, setModalState] = useState(null);

  const resultsTopRef = useRef(null);
  const searchBoxRef = useRef(null);
  const sortBoxRef = useRef(null);
  const gridContainerRef = useRef(null);
  const firstFilterMountRef = useRef(true);

  const cityNameDisplay = formatNoidaExtensionText(cityData?.cityName?.trim()) || '';

  const directoryAnimRef = useScrollAnimation((el) => {
    animateSectionCards(el, '.mpf-filter-sidebar--desktop', 0.04, { y: 20, duration: 0.78, immediate: true });
    animateParagraphStagger(el, '.mpf-dir-controls', { y: 14, duration: 0.68, immediate: true });
    animateSectionCards(el, '.mpf-anim-card', 0.055);
    animateImageMaskReveal(el, '.mpf-prop-media-link > img', {
      direction: 'bottom',
      scale: 1.07,
      duration: 0.9,
      stagger: 0.045,
    });
  }, [pageKey]);

  useEffect(() => {
    if (firstFilterMountRef.current) {
      firstFilterMountRef.current = false;
      return;
    }
    if (gridContainerRef.current) {
      animateFilterEntrance(gridContainerRef.current, '.mpf-anim-card', { y: 22, duration: 0.64 });
    }
  }, [filters, sortBy, viewMode, currentPage]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSuggestOpen(false);
      }
      if (sortBoxRef.current && !sortBoxRef.current.contains(e.target)) {
        setSortMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  const statusCounts = useMemo(() => {
    let ready = 0;
    let newLaunch = 0;
    let underConst = 0;
    normalizedProjects.forEach((p) => {
      if (matchesStatusTab(p, 'ready')) ready += 1;
      if (matchesStatusTab(p, 'new-launch')) newLaunch += 1;
      if (matchesStatusTab(p, 'under-construction')) underConst += 1;
    });
    return {
      all: normalizedProjects.length,
      ready,
      'new-launch': newLaunch,
      'under-construction': underConst,
    };
  }, [normalizedProjects]);

  const configOptions = useMemo(() => {
    const counts = new Map();
    normalizedProjects.forEach((p) => {
      projectConfigTokens(p).forEach((tok) => {
        counts.set(tok, (counts.get(tok) || 0) + 1);
      });
    });

    const entries = [...counts.entries()].map(([value, count]) => ({
      value,
      label: formatConfigDisplay(value),
      count,
    }));

    if (pageKey === 'commercial') {
      return entries.sort((a, b) => {
        const ai = COMMERCIAL_PREFERRED_ORDER.indexOf(a.value);
        const bi = COMMERCIAL_PREFERRED_ORDER.indexOf(b.value);
        if (ai !== -1 || bi !== -1) {
          return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
        }
        return b.count - a.count;
      });
    }

    return entries
      .sort((a, b) => {
        const abhk = a.value.match(/^(\d+)\s*bhk$/i);
        const bbhk = b.value.match(/^(\d+)\s*bhk$/i);
        if (abhk && bbhk) return Number(abhk[1]) - Number(bbhk[1]);
        if (abhk) return -1;
        if (bbhk) return 1;
        return b.count - a.count;
      })
      .slice(0, 12);
  }, [normalizedProjects, pageKey]);

  const cityOptions = useMemo(() => {
    const counts = new Map();
    normalizedProjects.forEach((p) => {
      const c = String(p.cityName || '').trim();
      if (c) counts.set(c, (counts.get(c) || 0) + 1);
    });
    return [...counts.entries()]
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [normalizedProjects]);

  const localityOptions = useMemo(() => {
    if (mode !== 'city') return [];
    const counts = new Map();
    normalizedProjects.forEach((p) => {
      const loc = extractLocalityName(p, cityNameDisplay);
      if (loc) counts.set(loc, (counts.get(loc) || 0) + 1);
    });
    return [...counts.entries()]
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [mode, normalizedProjects, cityNameDisplay]);

  const propertyTypeOptions = useMemo(() => {
    if (mode !== 'city' && !showCategoryTabs) return [];
    let residential = 0;
    let commercial = 0;
    let plots = 0;
    normalizedProjects.forEach((p) => {
      const t = String(p.propertyTypeName || p.category || '').toLowerCase();
      if (t.includes('commercial')) commercial += 1;
      else residential += 1;
      if (/\bplot(s)?\b/i.test(p.rawConfig || '')) plots += 1;
    });
    return [
      { value: 'Residential', label: 'Residential', count: residential },
      { value: 'Commercial', label: 'Commercial', count: commercial },
      { value: 'Plots', label: 'Plots/Land', count: plots },
    ].filter((opt) => mode === 'city' || opt.count > 0);
  }, [mode, showCategoryTabs, normalizedProjects]);

  const builderOptions = useMemo(() => {
    if (mode !== 'city') return [];
    const counts = new Map();
    normalizedProjects.forEach((p) => {
      const b = String(p.builderName || '').trim();
      if (b) counts.set(b, (counts.get(b) || 0) + 1);
    });
    return [...counts.entries()]
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [mode, normalizedProjects]);

  const searchSuggestions = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    if (q.length < 2) return [];
    return normalizedProjects
      .filter((p) =>
        [p.title, p.builderName, p.cityName, p.projectLocality, p.rawConfig]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 6);
  }, [filters.search, normalizedProjects]);

  const filteredProjects = useMemo(() => {
    const q = filters.search.trim().toLowerCase();

    const list = normalizedProjects.filter((p) => {
      if (q) {
        const blob = [
          p.title,
          p.builderName,
          p.cityName,
          p.projectLocality,
          p.projectAddress,
          p.rawConfig,
          p.rawStatus,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!blob.includes(q)) return false;
      }

      if (!matchesStatusTab(p, filters.status)) return false;
      if (!matchesCategoryTab(p, filters.category)) return false;

      if (filters.maxBudgetLakhs !== null) {
        const cr = parsePriceToCrore(p.projectPrice);
        if (!Number.isFinite(cr) || cr > filters.maxBudgetLakhs / 100) return false;
      }

      if (filters.budgets.length > 0) {
        if (!filters.budgets.some((b) => matchesSingleBudgetValue(p, b))) return false;
      }

      if (filters.configurations.length > 0) {
        if (!filters.configurations.some((cfg) => matchesProjectConfigSelection(p, cfg))) return false;
      }

      if (filters.cities.length > 0) {
        if (!filters.cities.includes(String(p.cityName || '').trim())) return false;
      }

      if (filters.localities.length > 0) {
        const loc = extractLocalityName(p, cityNameDisplay);
        if (!filters.localities.includes(loc)) return false;
      }

      if (filters.propertyTypes.length > 0) {
        const isComm = String(p.propertyTypeName || '').toLowerCase().includes('commercial');
        const isPlot = /\bplot(s)?\b/i.test(p.rawConfig || '');
        const matchesType = filters.propertyTypes.some((typeVal) => {
          if (typeVal === 'Commercial') return isComm;
          if (typeVal === 'Residential') return !isComm;
          if (typeVal === 'Plots') return isPlot;
          return false;
        });
        if (!matchesType) return false;
      }

      if (filters.builders.length > 0) {
        if (!filters.builders.includes(String(p.builderName || '').trim())) return false;
      }

      return true;
    });

    if (sortBy === 'price-low' || sortBy === 'price-high') {
      return [...list].sort((a, b) => {
        const pa = parsePriceToCrore(a.projectPrice);
        const pb = parsePriceToCrore(b.projectPrice);
        const va = Number.isFinite(pa) && pa > 0 ? pa : sortBy === 'price-low' ? Infinity : -1;
        const vb = Number.isFinite(pb) && pb > 0 ? pb : sortBy === 'price-low' ? Infinity : -1;
        return sortBy === 'price-low' ? va - vb : vb - va;
      });
    }

    if (sortBy === 'newest') {
      return [...list].sort((a, b) => {
        const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tb - ta;
      });
    }

    return list;
  }, [normalizedProjects, filters, sortBy, cityNameDisplay]);

  const perPage = viewMode === 'list' ? 9 : 12;
  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const pageItems = filteredProjects.slice((safePage - 1) * perPage, safePage * perPage);

  const activeFilterCount =
    (filters.search.trim() ? 1 : 0) +
    (filters.status !== 'all' ? 1 : 0) +
    (filters.category !== 'all' ? 1 : 0) +
    (filters.maxBudgetLakhs !== null ? 1 : 0) +
    filters.budgets.length +
    filters.configurations.length +
    filters.cities.length +
    filters.localities.length +
    filters.propertyTypes.length +
    filters.builders.length;

  const updateFilterArray = (key, val) => {
    setFilters((prev) => {
      const exists = prev[key].includes(val);
      return {
        ...prev,
        [key]: exists ? prev[key].filter((x) => x !== val) : [...prev[key], val],
      };
    });
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setFilters(EMPTY_FILTERS);
    setSortBy('relevance');
    setCurrentPage(1);
  };

  const handlePageChange = (nextPage) => {
    setCurrentPage(Math.max(1, Math.min(totalPages, nextPage)));
    if (resultsTopRef.current) {
      resultsTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const toggleSave = (property) => {
    setSavedIds((prev) =>
      prev.includes(property.id) ? prev.filter((id) => id !== property.id) : [...prev, property.id]
    );
  };

  const toggleCompare = (property) => {
    setComparedIds((prev) => {
      if (prev.includes(property.id)) return prev.filter((id) => id !== property.id);
      if (prev.length >= 3) return [...prev.slice(1), property.id];
      return [...prev, property.id];
    });
  };

  const budgetPresets = mode === 'city' ? CITY_BUDGET_PRESETS : GENERAL_BUDGET_PRESETS;
  const currentSortLabel =
    SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label || 'Sort by';

  return (
    <MpfSubpageShell
      modalState={modalState}
      onCloseModal={() => setModalState(null)}
      allProperties={normalizedProjects}
      comparedIds={comparedIds}
      onToggleCompare={toggleCompare}
      savedIds={savedIds}
      directoryRows={directoryRows}
    >
      <MpfSubHero
        mode={mode === 'city' ? 'city' : 'architectural'}
        variant="projects"
        breadcrumbs={breadcrumbs}
        title={heroTitle}
        subtitle={heroSubtitle}
        countLabel={`${normalizedProjects.length} ${normalizedProjects.length === 1 ? 'Project' : 'Projects'}`}
        monumentImage={cityData?.monumentImage}
        cityName={cityNameDisplay}
        onPostProperty={() => setModalState({ type: 'post', title: 'Post Your Property' })}
        onOpenContact={(title) => setModalState({ type: 'lead', title })}
        onOpenProfile={() => setModalState({ type: 'profile', title: 'Your Saved Shortlist' })}
        savedCount={savedIds.length}
      />

      {mode === 'builder' && builderDescription ? (
        <section className="mpf-builder-about-band" aria-label={`About ${builderName}`}>
          <div className="mpf-container">
            <div className="mpf-builder-about-card">
              <div className="mpf-builder-about-card__head">
                <h2 className="mpf-builder-about-card__title">About {builderName}</h2>
              </div>
              <p
                className={`mpf-builder-about-card__body ${
                  builderDescExpanded ? '' : 'is-clamped'
                }`}
              >
                {builderDescription}
              </p>
              {builderDescription.length > 320 ? (
                <button
                  type="button"
                  className="mpf-builder-about-card__toggle"
                  onClick={() => setBuilderDescExpanded((v) => !v)}
                >
                  {builderDescExpanded ? 'Show less' : 'Read full profile'}
                </button>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      <main className="mpf-directory-main" ref={resultsTopRef}>
        <div ref={directoryAnimRef} className="mpf-container">
          <div className="mpf-dir-controls">
            {showCategoryTabs ? (
              <div className="mpf-dir-status-group" role="tablist" aria-label="Project categories">
                <span className="mpf-dir-status-label">CATEGORY:</span>
                {[
                  { key: 'all', label: `All Categories (${normalizedProjects.length})` },
                  { key: 'commercial', label: 'Commercial' },
                  { key: 'residential', label: 'Residential' },
                  { key: 'new-launch', label: 'New Launch' },
                ].map((cat) => (
                  <button
                    key={cat.key}
                    type="button"
                    role="tab"
                    aria-selected={filters.category === cat.key}
                    className={`mpf-dir-status-pill ${
                      filters.category === cat.key ? 'is-active' : ''
                    }`}
                    onClick={() => {
                      setFilters((prev) => ({ ...prev, category: cat.key }));
                      setCurrentPage(1);
                    }}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            ) : null}

            {/* Search Bar */}
            <div className="mpf-dir-search-wrap" ref={searchBoxRef}>
              <form
                className="mpf-dir-search-bar"
                onSubmit={(e) => {
                  e.preventDefault();
                  setSuggestOpen(false);
                  setCurrentPage(1);
                }}
              >
                <div className="mpf-dir-search-input-box">
                  <img
                    src="/figma-implementation/assets/pages/search-icon.svg"
                    alt=""
                    width={20}
                    height={20}
                  />
                  <input
                    type="text"
                    className="mpf-dir-search-input"
                    value={filters.search}
                    onChange={(e) => {
                      setFilters((prev) => ({ ...prev, search: e.target.value }));
                      setSuggestOpen(true);
                      setCurrentPage(1);
                    }}
                    onFocus={() => setSuggestOpen(true)}
                    placeholder={searchPlaceholder}
                    aria-label={searchPlaceholder}
                  />
                  {filters.search ? (
                    <button
                      type="button"
                      className="mpf-dir-search-clear"
                      aria-label="Clear search"
                      onClick={() => {
                        setFilters((prev) => ({ ...prev, search: '' }));
                        setCurrentPage(1);
                      }}
                    >
                      <X size={14} />
                    </button>
                  ) : null}
                </div>
                <button type="submit" className="mpf-dir-search-btn">
                  Search Properties
                </button>
              </form>

              {suggestOpen && searchSuggestions.length > 0 ? (
                <div className="mpf-dir-search-suggest" role="listbox">
                  {searchSuggestions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="mpf-dir-search-suggest__item"
                      onClick={() => {
                        setFilters((prev) => ({ ...prev, search: item.title }));
                        setSuggestOpen(false);
                        setCurrentPage(1);
                      }}
                    >
                      <span className="mpf-dir-search-suggest__title">{item.title}</span>
                      <span className="mpf-dir-search-suggest__meta">
                        {item.cityName ? (
                          <>
                            {item.cityName}
                            {item.price ? ' • ' : ''}
                          </>
                        ) : null}
                        {item.price ? (
                          <MpfPriceText
                            pricePrefix={item.pricePrefix}
                            priceSuffix={item.priceSuffix}
                            price={item.price}
                          />
                        ) : null}
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Status Pills + Actions */}
            <div className="mpf-dir-toolbar">
              <div className="mpf-dir-status-group" role="group" aria-label="Filter by possession status">
                <span className="mpf-dir-status-label">STATUS:</span>
                {[
                  { key: 'all', label: `All Projects (${statusCounts.all})` },
                  ...(statusCounts.ready > 0
                    ? [{ key: 'ready', label: 'Ready to Move' }]
                    : []),
                  ...(statusCounts['new-launch'] > 0
                    ? [{ key: 'new-launch', label: 'New Launch' }]
                    : []),
                  ...(statusCounts['under-construction'] > 0
                    ? [{ key: 'under-construction', label: 'Under Construction' }]
                    : []),
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={`mpf-dir-status-pill ${filters.status === tab.key ? 'is-active' : ''}`}
                    onClick={() => {
                      setFilters((prev) => ({ ...prev, status: tab.key }));
                      setCurrentPage(1);
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="mpf-dir-right-actions">
                <button
                  type="button"
                  className="mpf-dir-mobile-filter-btn"
                  onClick={() => setDrawerOpen(true)}
                >
                  <SlidersHorizontal size={14} />
                  <span>
                    Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                  </span>
                </button>

                {activeFilterCount > 0 || sortBy !== 'relevance' ? (
                  <button
                    type="button"
                    className="mpf-dir-clear-btn"
                    onClick={clearAllFilters}
                  >
                    Clear Filters
                  </button>
                ) : null}

                {mode !== 'city' ? (
                  <div className="mpf-dir-view-toggle" role="group" aria-label="Layout view toggle">
                    <button
                      type="button"
                      className={`mpf-dir-view-btn ${viewMode === 'list' ? 'is-active' : ''}`}
                      onClick={() => {
                        setViewMode('list');
                        setCurrentPage(1);
                      }}
                    >
                      <List size={14} aria-hidden="true" />
                      <span>List</span>
                    </button>
                    <button
                      type="button"
                      className={`mpf-dir-view-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
                      onClick={() => {
                        setViewMode('grid');
                        setCurrentPage(1);
                      }}
                    >
                      <LayoutGrid size={14} aria-hidden="true" />
                      <span>Grid</span>
                    </button>
                  </div>
                ) : null}

                <div className="mpf-dir-sort-wrap" ref={sortBoxRef}>
                  <button
                    type="button"
                    className="mpf-dir-sort-btn"
                    aria-expanded={sortMenuOpen}
                    onClick={() => setSortMenuOpen((o) => !o)}
                  >
                    <span>{sortBy === 'relevance' ? 'Sort by' : currentSortLabel}</span>
                    <ChevronDown size={14} aria-hidden="true" />
                  </button>

                  {sortMenuOpen ? (
                    <div className="mpf-dir-sort-menu" role="menu">
                      {SORT_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          role="menuitem"
                          className={`mpf-dir-sort-option ${sortBy === opt.value ? 'is-active' : ''}`}
                          onClick={() => {
                            setSortBy(opt.value);
                            setSortMenuOpen(false);
                            setCurrentPage(1);
                          }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          <div className="mpf-dir-layout">
            <aside className="mpf-filter-sidebar mpf-filter-sidebar--desktop" aria-label="Property filters">
              <MpfFilterSidebarContent
                mode={mode}
                totalMatches={filteredProjects.length}
                matchSuffix={mode === 'city' ? `${cityNameDisplay} matches` : `${paginationLabel.replace(/\s*Projects$/i, '')} matches`}
                filters={filters}
                onClearAll={clearAllFilters}
                onSetMaxBudgetLakhs={(val) => {
                  setFilters((prev) => ({ ...prev, maxBudgetLakhs: val }));
                  setCurrentPage(1);
                }}
                onToggleBudgetPreset={(val) => updateFilterArray('budgets', val)}
                onToggleConfig={(val) => updateFilterArray('configurations', val)}
                onToggleCity={(val) => updateFilterArray('cities', val)}
                onToggleLocality={(val) => updateFilterArray('localities', val)}
                onTogglePropertyType={(val) => updateFilterArray('propertyTypes', val)}
                onToggleBuilder={(val) => updateFilterArray('builders', val)}
                budgetPresets={budgetPresets}
                configOptions={configOptions}
                cityOptions={cityOptions}
                localityOptions={localityOptions}
                propertyTypeOptions={propertyTypeOptions}
                builderOptions={builderOptions}
                onApply={() => {
                  if (resultsTopRef.current) {
                    resultsTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
              />
            </aside>

            <div className="mpf-dir-results-col">
              {pageItems.length === 0 ? (
                <div className="mpf-dir-empty">
                  <h3>No Matching Projects Found</h3>
                  <p>
                    Try adjusting your budget, configuration, or search keyword to view more
                    verified projects.
                  </p>
                  <button
                    type="button"
                    className="mpf-dir-search-btn"
                    onClick={clearAllFilters}
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div ref={gridContainerRef} className={`mpf-dir-grid ${viewMode === 'list' ? 'is-list' : ''}`}>
                  {pageItems.map((item) => (
                    <PropertyCard
                      key={item.id}
                      property={item}
                      variant={viewMode === 'list' ? 'horizontal' : 'vertical'}
                      richListingCard={mode === 'projects'}
                      initialNearbyCatalog={initialNearbyCatalog}
                      isSaved={savedIds.includes(item.id)}
                      isCompared={comparedIds.includes(item.id)}
                      onToggleSave={toggleSave}
                      onToggleCompare={toggleCompare}
                      onViewDetails={(prop) =>
                        setModalState({ type: 'property', title: prop.title, property: prop })
                      }
                    />
                  ))}
                </div>
              )}

              <MpfDirectoryPagination
                currentPage={safePage}
                totalPages={totalPages}
                totalItems={filteredProjects.length}
                itemLabel={paginationLabel}
                onPageChange={handlePageChange}
                variant="directory"
              />
            </div>
          </div>
        </div>
      </main>

      {mode === 'city' && cityData ? (
        <MpfCityGuideSection
          cityData={cityData}
          projects={normalizedProjects}
          faqs={cityFaqs}
          listingContent={listingContent}
          onConsult={(title) => setModalState({ type: 'lead', title })}
        />
      ) : null}

      {drawerOpen ? (
        <div
          className="mpf-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Filter projects"
        >
          <div className="mpf-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <MpfFilterSidebarContent
              mode={mode}
              isDrawer
              onCloseDrawer={() => setDrawerOpen(false)}
              totalMatches={filteredProjects.length}
              matchSuffix="matches"
              filters={filters}
              onClearAll={clearAllFilters}
              onSetMaxBudgetLakhs={(val) => {
                setFilters((prev) => ({ ...prev, maxBudgetLakhs: val }));
                setCurrentPage(1);
              }}
              onToggleBudgetPreset={(val) => updateFilterArray('budgets', val)}
              onToggleConfig={(val) => updateFilterArray('configurations', val)}
              onToggleCity={(val) => updateFilterArray('cities', val)}
              onToggleLocality={(val) => updateFilterArray('localities', val)}
              onTogglePropertyType={(val) => updateFilterArray('propertyTypes', val)}
              onToggleBuilder={(val) => updateFilterArray('builders', val)}
              budgetPresets={budgetPresets}
              configOptions={configOptions}
              cityOptions={cityOptions}
              localityOptions={localityOptions}
              propertyTypeOptions={propertyTypeOptions}
              builderOptions={builderOptions}
              onApply={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </MpfSubpageShell>
  );
}
