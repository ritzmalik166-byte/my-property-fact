'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Search, X } from 'lucide-react';
import { useSiteData } from '@/app/_global_components/contexts/SiteDataContext';
import {
  projectNameMatchesSearch,
  scoreProjectFieldsSearchMatch,
} from '@/app/_global_components/projectSearchUtils';
import {
  fetchCategoryDatasetOnDemand,
  matchesCompareCategory,
  normalizeCompareCandidate,
} from './comparePropertiesHelpers';

const MAX_INITIAL_SUGGESTIONS = 12;
const MAX_SEARCH_RESULTS = 40;
const DEBOUNCE_MS = 280;
const MODAL_EASE = [0.22, 1, 0.36, 1];

export default function ComparePropertyPickerModal({
  isOpen,
  slotIndex,
  onClose,
  onSelectCandidate,
  selectedKeys,
  activeCategory,
  onCategoryChange,
  categoryTabs,
  initialSuggestions = [],
}) {
  const { ensureProjectCatalog } = useSiteData();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [categoryExtraItems, setCategoryExtraItems] = useState([]);
  const [catalogCandidates, setCatalogCandidates] = useState([]);
  const [rentCandidates, setRentCandidates] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [reloadNonce, setReloadNonce] = useState(0);

  const inputRef = useRef(null);
  const catalogLoadedRef = useRef(false);

  // Reset search text on modal open and focus input cleanly
  useEffect(() => {
    if (!isOpen) return undefined;
    setQuery('');
    setDebouncedQuery('');
    setErrorMsg('');
    const t = setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    return () => clearTimeout(t);
  }, [isOpen, slotIndex]);

  // Escape key closes modal
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // Debounce user typing
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setDebouncedQuery('');
      return undefined;
    }
    const timer = setTimeout(() => {
      setDebouncedQuery(trimmed);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  // Fetch category-specific suggestions on demand without loading entire DB upfront
  useEffect(() => {
    if (!isOpen) return undefined;
    let cancelled = false;
    const cat = String(activeCategory || 'all').toLowerCase();

    async function loadCategoryPool() {
      setErrorMsg('');
      if (cat === 'rent' || cat === 'commercial') {
        setIsLoading(true);
        try {
          const items = await fetchCategoryDatasetOnDemand(cat);
          if (!cancelled && Array.isArray(items)) {
            if (cat === 'rent') setRentCandidates(items);
            else setCategoryExtraItems(items);
          }
        } catch (err) {
          if (!cancelled) {
            setErrorMsg(err?.message || 'Unable to load category properties.');
          }
        } finally {
          if (!cancelled) setIsLoading(false);
        }
      } else if (cat === 'new-launches') {
        const initialMatches = initialSuggestions.filter((item) =>
          matchesCompareCategory(item, 'new-launches')
        );
        if (
          initialMatches.length < 4 &&
          !catalogLoadedRef.current &&
          typeof ensureProjectCatalog === 'function'
        ) {
          setIsLoading(true);
          try {
            const list = await ensureProjectCatalog();
            if (!cancelled && Array.isArray(list)) {
              catalogLoadedRef.current = true;
              setCatalogCandidates(
                list.map((p) => normalizeCompareCandidate(p, 'project')).filter(Boolean)
              );
            }
          } catch (err) {
            if (!cancelled) setErrorMsg(err?.message || 'Unable to load New Launch projects.');
          } finally {
            if (!cancelled) setIsLoading(false);
          }
        }
      }
    }

    loadCategoryPool();
    return () => {
      cancelled = true;
    };
  }, [isOpen, activeCategory, ensureProjectCatalog, initialSuggestions, reloadNonce]);

  // On debounced search input (>= 2 chars), load/query existing project & rent APIs
  useEffect(() => {
    if (!isOpen) return undefined;
    const q = debouncedQuery.trim();
    if (q.length < 2) return undefined;

    let cancelled = false;
    async function loadSearchCatalog() {
      setErrorMsg('');
      const needRent = activeCategory === 'all' || activeCategory === 'rent';
      const needProjects = activeCategory !== 'rent';

      if (needProjects && !catalogLoadedRef.current && typeof ensureProjectCatalog === 'function') {
        setIsLoading(true);
      } else if (needRent && rentCandidates.length === 0) {
        setIsLoading(true);
      }

      try {
        const tasks = [];
        if (needProjects && !catalogLoadedRef.current && typeof ensureProjectCatalog === 'function') {
          tasks.push(
            ensureProjectCatalog().then((list) => {
              if (!cancelled && Array.isArray(list)) {
                catalogLoadedRef.current = true;
                setCatalogCandidates(
                  list.map((p) => normalizeCompareCandidate(p, 'project')).filter(Boolean)
                );
              }
            })
          );
        }
        if (needRent && rentCandidates.length === 0) {
          tasks.push(
            fetchCategoryDatasetOnDemand('rent').then((items) => {
              if (!cancelled && Array.isArray(items)) {
                setRentCandidates(items);
              }
            })
          );
        }
        if (tasks.length) {
          await Promise.all(tasks);
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(err?.message || 'Failed to search properties. Please try again.');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadSearchCatalog();
    return () => {
      cancelled = true;
    };
  }, [isOpen, debouncedQuery, activeCategory, ensureProjectCatalog, rentCandidates.length, reloadNonce]);

  const combinedPool = useMemo(() => {
    const map = new Map();
    const sources =
      debouncedQuery.length >= 2 && catalogCandidates.length > 0
        ? [...rentCandidates, ...catalogCandidates, ...categoryExtraItems, ...initialSuggestions]
        : [...initialSuggestions, ...categoryExtraItems, ...catalogCandidates, ...rentCandidates];

    for (const item of sources) {
      if (item?.key && !map.has(item.key)) {
        map.set(item.key, item);
      }
    }
    return Array.from(map.values());
  }, [debouncedQuery, catalogCandidates, categoryExtraItems, rentCandidates, initialSuggestions]);

  const visibleItems = useMemo(() => {
    const categoryFiltered = combinedPool.filter((item) =>
      matchesCompareCategory(item, activeCategory)
    );

    const q = debouncedQuery.trim();
    if (q.length < 2) {
      return categoryFiltered.slice(0, MAX_INITIAL_SUGGESTIONS);
    }

    const qLower = q.toLowerCase();
    const words = qLower.split(/\s+/).filter(Boolean);

    const scored = [];
    for (const item of categoryFiltered) {
      const pseudoRaw = {
        projectName: item.name,
        cityName: item.city,
        projectLocality: item.locality,
        builderName: item.builderName,
        projectAddress: item.location,
      };
      const fieldScore = scoreProjectFieldsSearchMatch(pseudoRaw, q);
      const exactNameMatch = projectNameMatchesSearch(item.name, q);
      const haystack = `${item.name} ${item.location} ${item.builderName} ${item.propertyTypeName}`
        .toLowerCase();
      const allWordsMatch = words.every((w) => haystack.includes(w));

      if (exactNameMatch || fieldScore >= 0 || allWordsMatch) {
        const rankScore =
          (exactNameMatch ? 5000 : 0) +
          (fieldScore >= 0 ? fieldScore : 0) +
          (allWordsMatch ? 400 : 0);
        scored.push({ item, rankScore });
      }
    }

    scored.sort((a, b) => b.rankScore - a.rankScore);
    return scored.slice(0, MAX_SEARCH_RESULTS).map((entry) => entry.item);
  }, [combinedPool, activeCategory, debouncedQuery]);

  const isSearchingMode = debouncedQuery.trim().length >= 2;
  const isTypingDebounce = query.trim().length >= 2 && query.trim() !== debouncedQuery.trim();
  const listKey = `${activeCategory}-${debouncedQuery}-${visibleItems.length}`;

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          key="picker-backdrop"
          className="mpf-picker-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mpf-picker-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: MODAL_EASE }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key="picker-card"
            className="mpf-picker-modal"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.3, ease: MODAL_EASE }}
          >
            <div className="mpf-picker-modal__head">
              <h2 id="mpf-picker-modal-title" className="mpf-picker-modal__title">
                Select Property {slotIndex != null ? `0${slotIndex + 1}` : ''} to Compare
              </h2>
              <button
                type="button"
                className="mpf-picker-modal__close"
                onClick={onClose}
                aria-label="Close property selector"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mpf-picker-modal__controls">
              <div className="mpf-picker-search-wrap">
                <Search size={17} className="mpf-picker-search-icon" aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="text"
                  className="mpf-picker-search-input"
                  placeholder="Search by project name, sector, city, or builder..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search properties"
                />
                {query ? (
                  <button
                    type="button"
                    className="mpf-picker-clear-query"
                    onClick={() => {
                      setQuery('');
                      setDebouncedQuery('');
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear search query"
                  >
                    <X size={14} />
                  </button>
                ) : null}
              </div>

              <div className="mpf-compare-cat-group" role="tablist" aria-label="Category filter">
                {categoryTabs.map((tab) => {
                  const isActive = activeCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`mpf-compare-cat-btn ${isActive ? 'is-active' : ''}`}
                      onClick={() => onCategoryChange(tab.id)}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mpf-picker-modal__body">
              <div className="mpf-picker-list-meta">
                <span>
                  {isSearchingMode
                    ? `Search Results (${visibleItems.length})`
                    : `Popular Suggestions (${visibleItems.length})`}
                </span>
                <span>
                  Category: {categoryTabs.find((t) => t.id === activeCategory)?.label || 'All'}
                </span>
              </div>

              {errorMsg ? (
                <div className="mpf-picker-state" role="alert">
                  <span>{errorMsg}</span>
                  <button
                    type="button"
                    className="mpf-compare-btn-reset"
                    onClick={() => setReloadNonce((n) => n + 1)}
                  >
                    Retry
                  </button>
                </div>
              ) : isLoading || isTypingDebounce ? (
                <div className="mpf-picker-state">
                  <Loader2 size={22} className="animate-spin" aria-hidden="true" />
                  <span>
                    {isSearchingMode
                      ? 'Searching verified properties...'
                      : 'Loading category suggestions...'}
                  </span>
                </div>
              ) : visibleItems.length === 0 ? (
                <div className="mpf-picker-state">
                  <span>
                    {isSearchingMode
                      ? `No matching properties found for "${debouncedQuery}".`
                      : 'No properties available in this category yet.'}
                  </span>
                  {activeCategory !== 'all' ? (
                    <button
                      type="button"
                      className="mpf-compare-btn-reset"
                      onClick={() => onCategoryChange('all')}
                    >
                      Show All Categories
                    </button>
                  ) : null}
                </div>
              ) : (
                <motion.div
                  key={listKey}
                  className="mpf-picker-rows"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: MODAL_EASE }}
                >
                  {visibleItems.map((item) => {
                    const alreadySelected = selectedKeys.has(item.key);
                    return (
                      <button
                        key={item.key}
                        type="button"
                        className="mpf-picker-row"
                        disabled={alreadySelected}
                        onClick={() => onSelectCandidate(item)}
                      >
                        <span className="mpf-picker-row__name">
                          <span className="mpf-picker-row__name-text">{item.name}</span>
                          {alreadySelected ? (
                            <span className="mpf-picker-row__badge">Selected</span>
                          ) : item.propertyTypeName ? (
                            <span className="mpf-picker-row__badge">{item.propertyTypeName}</span>
                          ) : null}
                        </span>

                        <span className="mpf-picker-row__loc">{item.location}</span>

                        <span className="mpf-picker-row__price">
                          {item.priceDisplay}
                          {item.priceSuffix || ''}
                        </span>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
