'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Loader2, X } from 'lucide-react';
import Navbar from '../Navbar';
import MpfSubpageShell from './MpfSubpageShell';
import ComparePropertyPickerModal from './ComparePropertyPickerModal';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { gsap } from '../../animations/mpfGsap';
import { DEFAULT_PROJECT_CARD_IMAGE } from '@/lib/projectImageUrl';
import {
  COMPARE_CATEGORY_TABS,
  buildComparisonMatrixSections,
  fetchComparePropertyDetail,
  resolveLocateScoreApiBase,
} from './comparePropertiesHelpers';

function SlotLocateScoreDisplay({ locateEntry }) {
  if (!locateEntry || locateEntry.status === 'idle') {
    return <span className="mpf-compare-slot__locate-val">—</span>;
  }
  if (locateEntry.status === 'loading') {
    return (
      <span className="mpf-compare-slot__locate-val" style={{ fontSize: '13px', color: 'rgba(var(--mpf-black-rgb), 0.6)' }}>
        Evaluating...
      </span>
    );
  }
  if (locateEntry.status === 'done' && Number.isFinite(locateEntry.totalScore)) {
    return (
      <span className="mpf-compare-slot__locate-val">
        {locateEntry.totalScore}
        <span className="mpf-compare-slot__locate-max">
          /{locateEntry.maxTotalScore || 1000}
        </span>
      </span>
    );
  }
  return (
    <span className="mpf-compare-slot__locate-val" style={{ fontSize: '13px', color: 'rgba(var(--mpf-black-rgb), 0.5)' }}>
      N/A
    </span>
  );
}

function renderMatrixCellValue(row, val) {
  if (val == null) {
    return <span className="mpf-compare-cell mpf-compare-cell--dash">—</span>;
  }

  if (row.type === 'locate') {
    if (val.status === 'loading') {
      return (
        <span className="mpf-compare-cell" style={{ color: 'rgba(var(--mpf-black-rgb), 0.55)' }}>
          Fetching LOCATE Score...
        </span>
      );
    }
    if (val.status === 'done' && Number.isFinite(val.totalScore)) {
      return (
        <span className="mpf-compare-cell">
          <strong>{val.totalScore}</strong>{' '}
          <span style={{ color: 'rgba(var(--mpf-black-rgb), 0.6)', fontSize: '12px' }}>
            / {val.maxTotalScore || 1000}
            {val.grade ? ` · Grade ${val.grade}` : ''}
          </span>
        </span>
      );
    }
    return <span className="mpf-compare-cell mpf-compare-cell--dash">Not Indexed</span>;
  }

  if (row.type === 'amenity-count') {
    const count = Number(val) || 0;
    return (
      <span className="mpf-compare-cell">
        <strong>{count}</strong>{' '}
        <span style={{ color: 'rgba(var(--mpf-black-rgb), 0.6)', fontSize: '12px' }}>
          {count === 1 ? 'amenity listed' : 'amenities listed'}
        </span>
      </span>
    );
  }

  if (row.type === 'amenity-bool') {
    if (val.available) {
      return (
        <span className="mpf-compare-cell mpf-compare-cell--amenity">
          <span className="mpf-compare-check-pill" aria-hidden="true">
            <img
              src="/figma-implementation/assets/compare/check-green.svg"
              alt=""
              width={12}
              height={12}
            />
          </span>
          <span>{val.matchedName || 'Available'}</span>
        </span>
      );
    }
    return <span className="mpf-compare-cell mpf-compare-cell--dash">Not Listed</span>;
  }

  if (val === '—') {
    return <span className="mpf-compare-cell mpf-compare-cell--dash">—</span>;
  }

  return <span className="mpf-compare-cell">{val}</span>;
}

export default function MpfComparePropertiesClient({
  initialSuggestions = [],
  popularMatchups = [],
  statusMapEntries = [],
  categoryTabs = COMPARE_CATEGORY_TABS,
  directoryRows,
}) {
  const [slots, setSlots] = useState([null, null, null]);
  const [slotLoading, setSlotLoading] = useState([false, false, false]);
  const [slotErrors, setSlotErrors] = useState(['', '', '']);
  const [locateScores, setLocateScores] = useState({});
  const [activeCategory, setActiveCategory] = useState('all');
  const [pickerSlotIndex, setPickerSlotIndex] = useState(null);
  const [modalState, setModalState] = useState(null);

  const matrixSectionRef = useRef(null);
  const locateInFlightRef = useRef(new Set());
  const slotRequestTokenRef = useRef([0, 0, 0]);

  const statusMap = useMemo(() => new Map(statusMapEntries), [statusMapEntries]);

  const selectedCount = useMemo(
    () => slots.filter(Boolean).length,
    [slots]
  );

  const selectedKeys = useMemo(() => {
    const set = new Set();
    slots.forEach((s) => {
      if (s?.key) set.add(s.key);
    });
    return set;
  }, [slots]);

  const canCompare = selectedCount >= 2;

  // Hero entrance animation
  const pageRef = useScrollAnimation((el) => {
    const heroItems = el.querySelectorAll('.mpf-compare-hero__anim');
    const heroFloats = el.querySelectorAll('.mpf-compare-hero__float');
    const workbench = el.querySelector('.mpf-compare-workbench');

    if (heroItems.length) {
      gsap.fromTo(
        heroItems,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }

    if (heroFloats.length) {
      gsap.fromTo(
        heroFloats,
        { scale: 0.86, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }

    if (workbench) {
      gsap.fromTo(
        workbench,
        { y: 36, opacity: 0, willChange: 'transform, opacity' },
        {
          y: 0,
          opacity: 1,
          duration: 0.78,
          ease: 'power3.out',
          force3D: true,
          clearProps: 'transform,opacity,willChange',
        }
      );
    }
  }, []);

  // Animate Specification Matrix cleanly when >= 2 properties become selected
  useEffect(() => {
    if (!canCompare || !matrixSectionRef.current) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        matrixSectionRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    }, matrixSectionRef);
    return () => ctx.revert();
  }, [canCompare]);

  // Fetch live LOCATE Score for a selected property's city + locality
  const triggerLocateScoreFetch = useCallback(async (detail) => {
    if (!detail?.key) return;
    const cityName = String(detail.city || '').trim();
    const sectorName = String(detail.locality || '').trim();
    if (!cityName || !sectorName) {
      setLocateScores((prev) => ({ ...prev, [detail.key]: { status: 'unavailable' } }));
      return;
    }
    if (locateInFlightRef.current.has(detail.key)) return;
    locateInFlightRef.current.add(detail.key);

    setLocateScores((prev) => {
      if (prev[detail.key]?.status === 'done') return prev;
      return { ...prev, [detail.key]: { status: 'loading' } };
    });

    try {
      const locateBase = resolveLocateScoreApiBase();
      const postRes = await fetch(`${locateBase}api/input`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city: cityName, sector: sectorName }),
      });
      if (!postRes.ok) throw new Error('Locate init failed');
      const postData = await postRes.json();
      const jobId = postData?.id;
      if (!jobId) throw new Error('Missing locate job ID');

      for (let attempt = 0; attempt < 25; attempt++) {
        const replyRes = await fetch(`${locateBase}api/reply/${jobId}`);
        if (!replyRes.ok) throw new Error('Locate poll failed');
        const replyData = await replyRes.json();
        if (replyData?.status === 'done') {
          const summary = replyData?.result?.summary;
          if (summary && Number.isFinite(Number(summary.totalScore))) {
            setLocateScores((prev) => ({
              ...prev,
              [detail.key]: {
                status: 'done',
                totalScore: Math.round(Number(summary.totalScore)),
                maxTotalScore: Math.round(Number(summary.maxTotalScore || 1000)),
                grade: summary.grade || '',
              },
            }));
          } else {
            setLocateScores((prev) => ({ ...prev, [detail.key]: { status: 'unavailable' } }));
          }
          return;
        }
        await new Promise((resolve) => setTimeout(resolve, 1300));
      }
      setLocateScores((prev) => ({ ...prev, [detail.key]: { status: 'unavailable' } }));
    } catch {
      setLocateScores((prev) => ({ ...prev, [detail.key]: { status: 'unavailable' } }));
    } finally {
      locateInFlightRef.current.delete(detail.key);
    }
  }, []);

  const assignPropertyToSlot = useCallback(
    async (slotIdx, candidate) => {
      if (slotIdx == null || slotIdx < 0 || slotIdx > 2 || !candidate) return;

      // Prevent duplicate selection in another slot
      const duplicateInOtherSlot = slots.some(
        (existing, idx) => idx !== slotIdx && existing?.key === candidate.key
      );
      if (duplicateInOtherSlot) return;

      const token = (slotRequestTokenRef.current[slotIdx] || 0) + 1;
      slotRequestTokenRef.current[slotIdx] = token;

      setPickerSlotIndex(null);
      setSlotErrors((prev) => {
        const next = [...prev];
        next[slotIdx] = '';
        return next;
      });
      setSlotLoading((prev) => {
        const next = [...prev];
        next[slotIdx] = true;
        return next;
      });

      // Immediately populate lightweight summary so card responds instantly
      setSlots((prev) => {
        const next = [...prev];
        next[slotIdx] = {
          ...candidate,
          ratePerSqft: 'Loading...',
          estMonthlyEmi: 'Loading...',
          areaSqFtLabel: 'Loading...',
          areaSqMtLabel: 'Loading...',
          plansSummary: 'Loading...',
          facing: '—',
          reraNo: 'Loading...',
          possession: 'Loading...',
          amenitiesList: [],
          locationBenefits: [],
        };
        return next;
      });

      try {
        const fullDetail = await fetchComparePropertyDetail(candidate, statusMap);
        if (slotRequestTokenRef.current[slotIdx] !== token) return;
        setSlots((prev) => {
          const next = [...prev];
          next[slotIdx] = fullDetail;
          return next;
        });
        triggerLocateScoreFetch(fullDetail);
      } catch (err) {
        if (slotRequestTokenRef.current[slotIdx] !== token) return;
        setSlotErrors((prev) => {
          const next = [...prev];
          next[slotIdx] = err?.message || 'Unable to load full property specs.';
          return next;
        });
      } finally {
        if (slotRequestTokenRef.current[slotIdx] === token) {
          setSlotLoading((prev) => {
            const next = [...prev];
            next[slotIdx] = false;
            return next;
          });
        }
      }
    },
    [slots, statusMap, triggerLocateScoreFetch]
  );

  const handleRemoveSlot = (slotIdx) => {
    slotRequestTokenRef.current[slotIdx] = (slotRequestTokenRef.current[slotIdx] || 0) + 1;
    setSlots((prev) => {
      const next = [...prev];
      next[slotIdx] = null;
      return next;
    });
    setSlotLoading((prev) => {
      const next = [...prev];
      next[slotIdx] = false;
      return next;
    });
    setSlotErrors((prev) => {
      const next = [...prev];
      next[slotIdx] = '';
      return next;
    });
  };

  const handleResetAll = () => {
    slotRequestTokenRef.current = slotRequestTokenRef.current.map((t) => t + 1);
    setSlots([null, null, null]);
    setSlotLoading([false, false, false]);
    setSlotErrors(['', '', '']);
    setActiveCategory('all');
  };

  const handleScrollToMatrix = () => {
    if (!canCompare) return;
    matrixSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleLoadMatchup = async (matchup) => {
    if (!matchup?.left || !matchup?.right) return;
    slotRequestTokenRef.current = slotRequestTokenRef.current.map((t) => t + 1);
    setSlots([null, null, null]);
    setSlotErrors(['', '', '']);

    // Assign left -> slot 0 and right -> slot 1 cleanly in parallel
    setSlotLoading([true, true, false]);
    try {
      const [detailLeft, detailRight] = await Promise.all([
        fetchComparePropertyDetail(matchup.left, statusMap),
        fetchComparePropertyDetail(matchup.right, statusMap),
      ]);
      setSlots([detailLeft, detailRight, null]);
      triggerLocateScoreFetch(detailLeft);
      triggerLocateScoreFetch(detailRight);
      setTimeout(() => {
        matrixSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } catch {
      setSlotErrors(['Unable to load matchup.', 'Unable to load matchup.', '']);
    } finally {
      setSlotLoading([false, false, false]);
    }
  };

  const matrixData = useMemo(
    () => buildComparisonMatrixSections(slots, locateScores),
    [slots, locateScores]
  );

  return (
    <MpfSubpageShell
      modalState={modalState}
      onCloseModal={() => setModalState(null)}
      directoryRows={directoryRows}
    >
      <div ref={pageRef} className="mpf-compare-page">
        {/* HERO SECTION */}
        <section className="mpf-compare-hero" aria-label="Compare Properties Header">
          <div className="mpf-compare-hero__ambient" aria-hidden="true">
            <span className="mpf-compare-hero__glow mpf-compare-hero__glow--center" />
            <span className="mpf-compare-hero__glow mpf-compare-hero__glow--gold-top" />
            <span className="mpf-compare-hero__glow mpf-compare-hero__glow--gold-bottom" />
          </div>

          <div className="mpf-sub-hero__nav">
            <Navbar
              onPostProperty={() => setModalState({ type: 'post', title: 'Post Your Property' })}
              onOpenContact={(title) => setModalState({ type: 'lead', title })}
              onOpenProfile={() => setModalState({ type: 'profile', title: 'Your Saved Shortlist' })}
            />
          </div>

          <div className="mpf-compare-hero__inner">
            <div className="mpf-compare-hero__float mpf-compare-hero__float--tl" aria-hidden="true">
              <img
                src="/figma-implementation/assets/compare/hero-compare-tl.svg"
                alt=""
                width={24}
                height={24}
              />
            </div>
            <div className="mpf-compare-hero__float mpf-compare-hero__float--bl" aria-hidden="true">
              <img
                src="/figma-implementation/assets/compare/hero-compare-bl.svg"
                alt=""
                width={20}
                height={20}
              />
            </div>
            <div className="mpf-compare-hero__float mpf-compare-hero__float--tr" aria-hidden="true">
              <img
                src="/figma-implementation/assets/compare/hero-compare-tr.svg"
                alt=""
                width={24}
                height={24}
              />
            </div>
            <div className="mpf-compare-hero__float mpf-compare-hero__float--br" aria-hidden="true">
              <img
                src="/figma-implementation/assets/compare/hero-compare-br.svg"
                alt=""
                width={20}
                height={20}
              />
            </div>

            <nav className="mpf-sub-hero__breadcrumb mpf-compare-hero__anim" aria-label="Breadcrumb">
              <Link href="/mpf">Home</Link>
              <span className="mpf-sub-hero__breadcrumb-sep" aria-hidden="true">
                &gt;
              </span>
              <span className="mpf-sub-hero__breadcrumb-current">Compare Properties</span>
            </nav>

            <h1 className="mpf-compare-hero__title mpf-compare-hero__anim">
              Compare Properties
            </h1>
            <p className="mpf-compare-hero__subtitle mpf-compare-hero__anim">
              Evaluate up to three shortlisted properties together across pricing per sq.ft,
              floor area, possession timeline, RERA compliance, and LOCATE Score so you can make a
              confident buying decision.
            </p>
          </div>
        </section>

        {/* BAND 1: FLOATING WORKBENCH SELECTOR */}
        <section className="mpf-compare-stone" aria-label="Property comparison selector">
          <div className="mpf-compare-container">
            <div className="mpf-compare-workbench">
              {/* Toolbar Header + Category Filter */}
              <div className="mpf-compare-toolbar">
                <div>
                  <h2 className="mpf-compare-toolbar__heading">
                    Compare Shortlisted Projects
                  </h2>
                  <p className="mpf-compare-toolbar__sub">
                    Select up to three projects or pick a category below.
                  </p>
                </div>

                <div
                  className="mpf-compare-cat-group"
                  role="tablist"
                  aria-label="Filter projects by category"
                >
                  {categoryTabs.map((tab) => {
                    const isActive = activeCategory === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`mpf-compare-cat-btn ${isActive ? 'is-active' : ''}`}
                        onClick={() => setActiveCategory(tab.id)}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3 Property Slots */}
              <div className="mpf-compare-slots">
                {[0, 1, 2].map((slotIdx) => {
                  const item = slots[slotIdx];
                  const isBusy = slotLoading[slotIdx];
                  const err = slotErrors[slotIdx];
                  const slotLabel =
                    slotIdx === 2 ? 'PROPERTY 03 (OPTIONAL)' : `PROPERTY 0${slotIdx + 1}`;
                  const emptyHeading =
                    slotIdx === 0
                      ? 'Select 1st Property'
                      : slotIdx === 1
                        ? 'Select 2nd Property'
                        : 'Add a 3rd Property';
                  const emptyDesc =
                    slotIdx === 2
                      ? 'Click + to compare a third option side-by-side.'
                      : 'Click to search and pick a verified property.';

                  return (
                    <div
                      key={slotLabel}
                      className={`mpf-compare-slot ${!item ? 'mpf-compare-slot--empty' : ''}`}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div className="mpf-compare-slot__top-row">
                          <span className="mpf-compare-slot__label">{slotLabel}</span>
                          {item ? (
                            <button
                              type="button"
                              className="mpf-compare-slot__clear"
                              onClick={() => handleRemoveSlot(slotIdx)}
                              aria-label={`Remove ${item.name} from ${slotLabel}`}
                            >
                              <X size={12} />
                              Remove
                            </button>
                          ) : null}
                        </div>

                        <button
                          type="button"
                          className="mpf-compare-trigger"
                          onClick={() => setPickerSlotIndex(slotIdx)}
                        >
                          <span
                            className={`mpf-compare-trigger__text ${!item ? 'is-placeholder' : ''}`}
                          >
                            {item
                              ? `${item.name}${item.locality ? ` — ${item.locality}` : ''}`
                              : `Choose Property 0${slotIdx + 1}...`}
                          </span>
                          <img
                            src="/figma-implementation/assets/compare/chevron-down.svg"
                            alt=""
                            width={16}
                            height={16}
                            className="mpf-compare-trigger__chevron"
                          />
                        </button>

                        {item ? (
                          <>
                            <div className="mpf-compare-slot__thumb">
                              <img
                                src={item.thumbnail || DEFAULT_PROJECT_CARD_IMAGE}
                                alt={item.name}
                              />
                              {isBusy ? (
                                <div
                                  style={{
                                    position: 'absolute',
                                    inset: 0,
                                    background: 'rgba(var(--mpf-green-deep-rgb), 0.45)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'var(--mpf-white)',
                                  }}
                                >
                                  <Loader2 size={22} className="animate-spin" />
                                </div>
                              ) : null}
                            </div>

                            <div className="mpf-compare-slot__meta">
                              <span className="mpf-compare-slot__builder">
                                {item.builderName || item.propertyTypeName || 'VERIFIED LISTING'}
                              </span>
                              <h3 className="mpf-compare-slot__name">{item.name}</h3>
                              <p className="mpf-compare-slot__loc">{item.location}</p>
                              {err ? (
                                <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--mpf-red-dark)' }}>
                                  {err}
                                </p>
                              ) : null}
                            </div>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="mpf-compare-empty-card"
                            onClick={() => setPickerSlotIndex(slotIdx)}
                          >
                            <span className="mpf-compare-empty-card__icon" aria-hidden="true">
                              <img
                                src="/figma-implementation/assets/compare/plus-add.svg"
                                alt=""
                                width={20}
                                height={20}
                              />
                            </span>
                            <span className="mpf-compare-empty-card__title">{emptyHeading}</span>
                            <span className="mpf-compare-empty-card__desc">{emptyDesc}</span>
                          </button>
                        )}
                      </div>

                      {item ? (
                        <div className="mpf-compare-slot__bottom">
                          <div>
                            <span className="mpf-compare-slot__price-label">Starting Price</span>
                            <span className="mpf-compare-slot__price">
                              {item.priceDisplay}
                              {item.priceSuffix || ''}
                            </span>
                          </div>

                          <div className="mpf-compare-slot__locate">
                            <span className="mpf-compare-slot__locate-label">LOCATE SCORE</span>
                            <SlotLocateScoreDisplay locateEntry={locateScores[item.key]} />
                          </div>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              {/* Action Bar Below Cards */}
              <div className="mpf-compare-action-bar">
                <p className="mpf-compare-action-bar__hint">
                  {canCompare
                    ? `Comparing ${selectedCount} properties side-by-side.`
                    : `Select at least ${2 - selectedCount} more ${
                        2 - selectedCount === 1 ? 'property' : 'properties'
                      } to view detailed specifications.`}
                </p>

                <div className="mpf-compare-action-bar__btns">
                  <button
                    type="button"
                    className="mpf-compare-btn-reset"
                    onClick={handleResetAll}
                    disabled={selectedCount === 0 && activeCategory === 'all'}
                  >
                    <img
                      src="/figma-implementation/assets/compare/reset-icon.svg"
                      alt=""
                      width={16}
                      height={16}
                    />
                    <span>Reset</span>
                  </button>

                  <button
                    type="button"
                    className="mpf-compare-btn-primary"
                    disabled={!canCompare}
                    onClick={handleScrollToMatrix}
                  >
                    Compare Properties
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BAND 2, 3, 4: SHOWN ONLY WHEN AT LEAST 2 PROPERTIES ARE SELECTED */}
        {canCompare ? (
          <>
            {/* BAND 2: DETAILED SPECIFICATION MATRIX */}
            <section
              id="compare-matrix"
              ref={matrixSectionRef}
              className="mpf-compare-matrix-sec"
              aria-label="Detailed Specification Matrix"
            >
              <div className="mpf-compare-container">
                <div className="mpf-compare-sec-head">
                  <div>
                    <div className="mpf-compare-sec-title-wrap">
                      <span className="mpf-compare-gold-bar" aria-hidden="true" />
                      <h2 className="mpf-compare-sec-title">Detailed Specification Matrix</h2>
                    </div>
                    <p className="mpf-compare-sec-sub">
                      Side-by-side breakdown across pricing, floor area, possession, location, and
                      amenities.
                    </p>
                  </div>

                  <div className="mpf-compare-param-count">
                    Showing <strong>{matrixData.totalParameters}</strong> parameters across{' '}
                    <strong>{selectedCount}</strong> properties
                  </div>
                </div>

                <div className="mpf-compare-matrix-scroll">
                  <div className="mpf-compare-matrix-inner">
                    {/* Synced Property Column Headers */}
                    <div className="mpf-compare-col-headers">
                      <div className="mpf-compare-col-spec">
                        <div className="mpf-compare-col-spec-eyebrow">SPECIFICATIONS</div>
                        <div className="mpf-compare-col-spec-title">
                          Comparing {selectedCount} Properties
                        </div>
                      </div>

                      <div className="mpf-compare-col-props">
                        {[0, 1, 2].map((idx) => {
                          const prop = slots[idx];
                          if (!prop) {
                            return (
                              <div key={`col-empty-${idx}`} className="mpf-compare-col-prop is-empty">
                                <div className="mpf-compare-col-prop__eyebrow">PROPERTY 0{idx + 1}</div>
                                <h3 className="mpf-compare-col-prop__name">Not Selected</h3>
                                <div className="mpf-compare-col-prop__meta">Use + above to add</div>
                              </div>
                            );
                          }
                          return (
                            <div key={prop.key} className="mpf-compare-col-prop">
                              <div className="mpf-compare-col-prop__eyebrow">PROPERTY 0{idx + 1}</div>
                              <h3 className="mpf-compare-col-prop__name">
                                <Link
                                  href={prop.detailHref || '/mpf/projects'}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{ color: 'inherit', textDecoration: 'none' }}
                                >
                                  {prop.name}
                                </Link>
                              </h3>
                              <div className="mpf-compare-col-prop__meta">
                                {prop.location} · {prop.priceDisplay}
                                {prop.priceSuffix || ''}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Grouped Parameter Sections */}
                    <div className="mpf-compare-groups">
                      {matrixData.sections.map((section) => (
                        <div key={section.id}>
                          <div className="mpf-compare-group__head">
                            <h3 className="mpf-compare-group__title">{section.title}</h3>
                          </div>

                          <div>
                            {section.rows.map((row) => (
                              <div key={row.id} className="mpf-compare-row">
                                <h4 className="mpf-compare-row__label">{row.label}</h4>
                                <div className="mpf-compare-row__cells">
                                  {row.values.map((val, colIdx) => (
                                    <div key={`${row.id}-col-${colIdx}`}>
                                      {renderMatrixCellValue(row, val)}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}

                            {section.id === 'delivery' ? (
                              <div className="mpf-compare-row">
                                <h4 className="mpf-compare-row__label">Full Property Page</h4>
                                <div className="mpf-compare-row__cells">
                                  {slots.map((prop, colIdx) =>
                                    prop ? (
                                      <div key={`link-${prop.key}`}>
                                        <Link
                                          href={prop.detailHref || '/mpf/projects'}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="mpf-compare-cell-link"
                                        >
                                          View Full Details →
                                        </Link>
                                      </div>
                                    ) : (
                                      <div key={`link-empty-${colIdx}`}>
                                        <span className="mpf-compare-cell mpf-compare-cell--dash">
                                          —
                                        </span>
                                      </div>
                                    )
                                  )}
                                </div>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        ) : null}

        {/* BAND 3 & 4: POPULAR COMPARISONS + PERSONALIZED ADVISORY (Always Visible) */}
        <section className="mpf-compare-lower-sec" aria-label="Popular Comparisons and Advisory">
              <div className="mpf-compare-container">
                {popularMatchups.length > 0 ? (
                  <>
                    <div className="mpf-compare-sec-head">
                      <div>
                        <div className="mpf-compare-sec-title-wrap">
                          <span className="mpf-compare-gold-bar" aria-hidden="true" />
                          <h2 className="mpf-compare-sec-title">Popular Property Comparisons</h2>
                        </div>
                        <p className="mpf-compare-sec-sub">
                          Load a trending side-by-side matchup into the workbench with one click.
                        </p>
                      </div>
                    </div>

                    <div className="mpf-compare-popular-grid">
                      {popularMatchups.map((matchup) => (
                        <article key={matchup.id} className="mpf-compare-matchup-card">
                          <div>
                            <span
                              className={`mpf-compare-matchup-card__pill ${
                                matchup.tone === 'gold' ? 'is-gold' : ''
                              }`}
                            >
                              {matchup.tag}
                            </span>
                            <h3 className="mpf-compare-matchup-card__title">
                              {matchup.left.name} vs {matchup.right.name}
                            </h3>
                            <p className="mpf-compare-matchup-card__meta">
                              {matchup.left.locality || matchup.left.city} vs{' '}
                              {matchup.right.locality || matchup.right.city} ·{' '}
                              {matchup.left.priceDisplay} vs {matchup.right.priceDisplay}
                            </p>
                          </div>

                          <button
                            type="button"
                            className="mpf-compare-matchup-card__btn"
                            onClick={() => handleLoadMatchup(matchup)}
                          >
                            Compare Projects
                          </button>
                        </article>
                      ))}
                    </div>
                  </>
                ) : null}

                {/* Personalized Advisory Banner */}
                <div className="mpf-compare-advisory">
                  <div>
                    <span className="mpf-compare-advisory__eyebrow">PERSONALIZED ADVISORY</span>
                    <h2 className="mpf-compare-advisory__title">
                      Need a Deeper Floor-Plan &amp; Price Negotiation Brief?
                    </h2>
                    <p className="mpf-compare-advisory__desc">
                      Speak with a My Property Fact advisor for verified builder inventory,
                      payment-plan comparisons, and site-visit scheduling.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="mpf-compare-advisory__cta"
                    onClick={() =>
                      setModalState({
                        type: 'lead',
                        title: 'Talk to a Property Expert — Compare Properties',
                      })
                    }
                  >
                    <span>Talk to an Expert</span>
                    <img
                      src="/figma-implementation/assets/compare/arrow-right-dark.svg"
                      alt=""
                      width={16}
                      height={16}
                    />
                  </button>
                </div>
              </div>
            </section>
      </div>

      {/* Property Selection Modal */}
      <ComparePropertyPickerModal
        isOpen={pickerSlotIndex != null}
        slotIndex={pickerSlotIndex}
        onClose={() => setPickerSlotIndex(null)}
        onSelectCandidate={(candidate) => assignPropertyToSlot(pickerSlotIndex, candidate)}
        selectedKeys={selectedKeys}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        categoryTabs={categoryTabs}
        initialSuggestions={initialSuggestions}
      />
    </MpfSubpageShell>
  );
}
