'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { sanitizeHtml } from '@/app/_global_components/sanitize';
import { MpfPriceText } from '../PropertyCard';
import MpfCityTable, { normalizeMpfCityGuideHtml } from './MpfCityTable';
import { sanitizeCityDescriptionHtml } from '@/lib/cityMonumentImageUrl';
import { formatNoidaExtensionText } from '@/lib/slimSiteCatalog';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { animateMaskedHeadline } from '../../animations/textAnimations';
import { animateRowsStagger, animateSectionCards, animateStaggerElements } from '../../animations/scrollAnimations';
import { ScrollTrigger } from '../../animations/mpfGsap';

const CITY_COLLAPSED_HEIGHT = 176; // ~6 lines before Read More
const EXPAND_DURATION_MS = 440;

function MpfCityExpandableHtml({
  html,
  bodyClassName = 'mpf-city-guide__html',
  boxClassName = '',
  fadeSurface = 'sand',
}) {
  const clipRef = useRef(null);
  const innerRef = useRef(null);
  const toggleRef = useRef(null);
  const transitionStateRef = useRef('idle'); // 'idle' | 'expanding' | 'collapsing'
  const canExpandRef = useRef(false);
  const expandedRef = useRef(false);
  const rafAnchorRef = useRef(0);
  const rafStepRef = useRef(0);
  const endTimerRef = useRef(0);
  const stRefreshTimerRef = useRef(0);
  const stopListenersRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);

  expandedRef.current = expanded;

  const stopCollapseAnchor = useCallback(() => {
    if (rafAnchorRef.current) {
      cancelAnimationFrame(rafAnchorRef.current);
      rafAnchorRef.current = 0;
    }
    if (stopListenersRef.current) {
      stopListenersRef.current();
      stopListenersRef.current = null;
    }
  }, []);

  const clearPendingFramesAndTimers = useCallback(() => {
    if (rafStepRef.current) {
      cancelAnimationFrame(rafStepRef.current);
      rafStepRef.current = 0;
    }
    if (endTimerRef.current) {
      clearTimeout(endTimerRef.current);
      endTimerRef.current = 0;
    }
    if (stRefreshTimerRef.current) {
      clearTimeout(stRefreshTimerRef.current);
      stRefreshTimerRef.current = 0;
    }
  }, []);

  const scheduleScrollTriggerRefresh = useCallback((delay = 20) => {
    if (stRefreshTimerRef.current) clearTimeout(stRefreshTimerRef.current);
    stRefreshTimerRef.current = setTimeout(() => {
      stRefreshTimerRef.current = 0;
      if (typeof window !== 'undefined' && ScrollTrigger?.refresh) {
        ScrollTrigger.refresh();
      }
    }, delay);
  }, []);

  const startCollapseAnchor = useCallback(
    (anchorTop) => {
      stopCollapseAnchor();
      if (typeof window === 'undefined' || !toggleRef.current) return;

      let active = true;
      const cancelAnchor = () => {
        active = false;
        stopCollapseAnchor();
      };

      const onUserKey = (e) => {
        if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
          cancelAnchor();
        }
      };

      window.addEventListener('wheel', cancelAnchor, { passive: true, once: true });
      window.addEventListener('touchstart', cancelAnchor, { passive: true, once: true });
      window.addEventListener('keydown', onUserKey, { passive: true });
      stopListenersRef.current = () => {
        active = false;
        window.removeEventListener('wheel', cancelAnchor);
        window.removeEventListener('touchstart', cancelAnchor);
        window.removeEventListener('keydown', onUserKey);
      };

      const startTime = performance.now();
      const tick = () => {
        if (!active || !toggleRef.current) return;
        const curTop = toggleRef.current.getBoundingClientRect().top;
        const delta = curTop - anchorTop;
        if (Math.abs(delta) > 0.25) {
          window.scrollBy({ top: delta, behavior: 'instant' });
        }
        if (performance.now() - startTime < EXPAND_DURATION_MS + 100 && transitionStateRef.current === 'collapsing') {
          rafAnchorRef.current = requestAnimationFrame(tick);
        } else {
          stopCollapseAnchor();
        }
      };

      rafAnchorRef.current = requestAnimationFrame(tick);
    },
    [stopCollapseAnchor]
  );

  useEffect(() => {
    stopCollapseAnchor();
    clearPendingFramesAndTimers();
    transitionStateRef.current = 'idle';
    expandedRef.current = false;
    setExpanded(false);
    if (clipRef.current) {
      clipRef.current.style.transition = '';
      clipRef.current.style.height = '';
    }
  }, [html, stopCollapseAnchor, clearPendingFramesAndTimers]);

  useEffect(() => {
    return () => {
      stopCollapseAnchor();
      clearPendingFramesAndTimers();
    };
  }, [stopCollapseAnchor, clearPendingFramesAndTimers]);

  useEffect(() => {
    const innerEl = innerRef.current;
    const clipEl = clipRef.current;
    if (!innerEl || !clipEl) return undefined;

    const syncHeights = () => {
      const h = innerEl.scrollHeight;
      const nextCanExpand = h > CITY_COLLAPSED_HEIGHT + 12;
      const prevCanExpand = canExpandRef.current;
      canExpandRef.current = nextCanExpand;
      if (prevCanExpand !== nextCanExpand) {
        setCanExpand(nextCanExpand);
      }

      if (!nextCanExpand) {
        transitionStateRef.current = 'idle';
        clipEl.style.height = '';
        return;
      }

      if (!expandedRef.current && transitionStateRef.current === 'idle') {
        clipEl.style.transition = 'none';
        clipEl.style.height = `${CITY_COLLAPSED_HEIGHT}px`;
        void clipEl.offsetHeight;
        clipEl.style.transition = '';
      } else if (expandedRef.current && transitionStateRef.current === 'expanding') {
        clipEl.style.height = `${Math.max(h, CITY_COLLAPSED_HEIGHT)}px`;
      }
    };

    syncHeights();
    const ro = new ResizeObserver(syncHeights);
    ro.observe(innerEl);
    return () => ro.disconnect();
  }, [html]);

  const finishTransition = useCallback(() => {
    const clipEl = clipRef.current;
    if (transitionStateRef.current === 'expanding' && clipEl) {
      transitionStateRef.current = 'idle';
      clipEl.style.height = 'auto';
      scheduleScrollTriggerRefresh(20);
    } else if (transitionStateRef.current === 'collapsing') {
      transitionStateRef.current = 'idle';
      stopCollapseAnchor();
      scheduleScrollTriggerRefresh(20);
    }
  }, [scheduleScrollTriggerRefresh, stopCollapseAnchor]);

  const handleTransitionEnd = (e) => {
    if (e.target !== clipRef.current || e.propertyName !== 'height') return;
    if (endTimerRef.current) {
      clearTimeout(endTimerRef.current);
      endTimerRef.current = 0;
    }
    finishTransition();
  };

  const handleToggle = () => {
    const clipEl = clipRef.current;
    const innerEl = innerRef.current;
    const btnEl = toggleRef.current;

    stopCollapseAnchor();
    clearPendingFramesAndTimers();

    if (!clipEl || !innerEl) {
      setExpanded((prev) => !prev);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const nextExpanded = !expandedRef.current;
    const currentHeight = clipEl.getBoundingClientRect().height;

    if (nextExpanded) {
      expandedRef.current = true;
      setExpanded(true);

      if (prefersReduced) {
        transitionStateRef.current = 'idle';
        clipEl.style.transition = 'none';
        clipEl.style.height = 'auto';
        void clipEl.offsetHeight;
        clipEl.style.transition = '';
        scheduleScrollTriggerRefresh(20);
        return;
      }

      transitionStateRef.current = 'expanding';
      clipEl.style.transition = 'none';
      clipEl.style.height = `${currentHeight}px`;
      void clipEl.offsetHeight;
      clipEl.style.transition = '';

      rafStepRef.current = requestAnimationFrame(() => {
        rafStepRef.current = 0;
        if (!clipRef.current || !innerRef.current) return;
        const targetHeight = Math.max(innerRef.current.scrollHeight, CITY_COLLAPSED_HEIGHT);
        clipRef.current.style.height = `${targetHeight}px`;
      });

      endTimerRef.current = setTimeout(() => {
        endTimerRef.current = 0;
        finishTransition();
      }, EXPAND_DURATION_MS + 80);
      return;
    }

    // Record exact button viewport Y before collapse so user's view stays stationary
    const anchorTop = btnEl ? btnEl.getBoundingClientRect().top : null;

    expandedRef.current = false;
    setExpanded(false);

    if (prefersReduced) {
      transitionStateRef.current = 'idle';
      clipEl.style.transition = 'none';
      clipEl.style.height = `${CITY_COLLAPSED_HEIGHT}px`;
      void clipEl.offsetHeight;
      clipEl.style.transition = '';
      if (anchorTop !== null && typeof window !== 'undefined') {
        rafStepRef.current = requestAnimationFrame(() => {
          rafStepRef.current = 0;
          if (toggleRef.current) {
            const delta = toggleRef.current.getBoundingClientRect().top - anchorTop;
            if (Math.abs(delta) > 0.5) {
              window.scrollBy({ top: delta, behavior: 'instant' });
            }
          }
          scheduleScrollTriggerRefresh(20);
        });
      }
      return;
    }

    transitionStateRef.current = 'collapsing';
    clipEl.style.transition = 'none';
    clipEl.style.height = `${currentHeight}px`;
    void clipEl.offsetHeight;
    clipEl.style.transition = '';

    rafStepRef.current = requestAnimationFrame(() => {
      rafStepRef.current = 0;
      if (!clipRef.current) return;
      clipRef.current.style.height = `${CITY_COLLAPSED_HEIGHT}px`;
    });

    if (anchorTop !== null && typeof window !== 'undefined') {
      startCollapseAnchor(anchorTop);
    }

    endTimerRef.current = setTimeout(() => {
      endTimerRef.current = 0;
      finishTransition();
    }, EXPAND_DURATION_MS + 80);
  };

  if (!html) return null;

  const isCollapsed = canExpand && !expanded;
  const isExpanded = canExpand && expanded;

  return (
    <div className={`mpf-city-expand ${boxClassName}`.trim()}>
      <div
        ref={clipRef}
        className={`mpf-city-expand__clip mpf-city-expand__clip--${fadeSurface}${
          canExpand ? ' is-collapsible' : ''
        }${isCollapsed ? ' is-collapsed' : ''}${isExpanded ? ' is-expanded' : ''}`}
        onTransitionEnd={handleTransitionEnd}
      >
        <div
          ref={innerRef}
          className={bodyClassName}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>

      {canExpand ? (
        <button
          ref={toggleRef}
          type="button"
          className={`mpf-city-expand__toggle${expanded ? ' is-expanded' : ''}`}
          aria-expanded={expanded}
          onClick={handleToggle}
        >
          <span>{expanded ? 'Read Less' : 'Read More'}</span>
          <ChevronDown size={15} className="mpf-city-expand__icon" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export default function MpfCityGuideSection({
  cityData,
  projects = [],
  faqs = [],
  listingContent = null,
  onConsult,
}) {
  const cityName = formatNoidaExtensionText(cityData?.cityName?.trim()) || 'City';
  const rawGuideHtml = sanitizeCityDescriptionHtml(cityData?.cityDescription || '', cityName);
  const descriptionHtml = normalizeMpfCityGuideHtml(rawGuideHtml);

  const normalizedListingHtml = listingContent?.content
    ? sanitizeHtml(normalizeMpfCityGuideHtml(listingContent.content))
    : '';
  const snapshotRows = Array.isArray(projects) ? projects.slice(0, 6) : [];
  const validFaqs = Array.isArray(faqs) ? faqs.filter((f) => f?.question && f?.answer) : [];

  const guideRef = useScrollAnimation((el) => {
    animateMaskedHeadline(el, '.mpf-city-guide__header h2, .mpf-city-guide__block h3');
    animateRowsStagger(el, '.mpf-snapshot-table tbody tr');
    animateRowsStagger(el, '.mpf-city-faq-row');
  }, [cityName]);

  const bottomRef = useScrollAnimation((el) => {
    animateSectionCards(el, '.mpf-city-check-box, .mpf-city-cta-banner', 0.09);
    animateStaggerElements(el, '.mpf-city-check-grid > *', { y: 16, stagger: 0.05 });
  }, [cityName]);

  const snapshotColumns = [
    {
      key: 'project',
      label: 'PROJECT',
      render: (item) => (
        <Link
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className="mpf-snapshot-table__project"
        >
          {item.title}
        </Link>
      ),
    },
    {
      key: 'locality',
      label: 'LOCALITY',
      render: (item) => item.projectLocality || item.location || cityName,
    },
    {
      key: 'config',
      label: 'CONFIGURATION',
      render: (item) => item.spec1 || item.configuration || item.category,
    },
    {
      key: 'price',
      label: 'STARTING PRICE',
      cellClassName: 'mpf-snapshot-table__price',
      render: (item) => (
        <MpfPriceText
          pricePrefix={item.pricePrefix}
          priceSuffix={item.priceSuffix}
          price={item.price}
        />
      ),
    },
    {
      key: 'status',
      label: 'STATUS',
      render: (item) => (
        <span className="mpf-snapshot-table__status">
          {item.badge || 'Verified'}
        </span>
      ),
    },
  ];

  return (
    <>
      <section ref={guideRef} className="mpf-city-guide" aria-labelledby="mpf-city-guide-heading">
        <div className="mpf-container">
          <div className="mpf-city-guide__header">
            <h2 id="mpf-city-guide-heading">
              Everything You Need to Know Before Buying in {cityName}
            </h2>
          </div>

          <div className="mpf-city-guide__block">
            <h3>Property in {cityName}: Your Complete Guide</h3>
            {descriptionHtml ? (
              <MpfCityExpandableHtml
                html={descriptionHtml}
                bodyClassName="mpf-city-guide__html"
                fadeSurface="sand"
              />
            ) : (
              <div className="mpf-city-guide__html">
                <p>
                  Discover verified residential and commercial developments across {cityName}. Review
                  configurations, connectivity, possession timelines, and developer track records
                  before shortlisting your ideal property.
                </p>
              </div>
            )}
          </div>

          {snapshotRows.length > 0 ? (
            <div className="mpf-city-guide__block">
              <h3>Current Listings Snapshot</h3>
              <p className="mpf-city-guide__lead">
                Verified projects currently listed on My Property Fact in {cityName}:
              </p>

              <MpfCityTable
                columns={snapshotColumns}
                rows={snapshotRows}
                ariaLabel={`Current listings snapshot in ${cityName}`}
              />
            </div>
          ) : null}

          {normalizedListingHtml ? (
            <div className="mpf-city-guide__block">
              <MpfCityExpandableHtml
                html={normalizedListingHtml}
                bodyClassName="mpf-city-guide__html listing-seo-content__body"
                boxClassName="listing-seo-content__box"
                fadeSurface="white"
              />
            </div>
          ) : null}

          {validFaqs.length > 0 ? (
            <div className="mpf-city-guide__block mpf-city-guide__block--faq">
              <h3>Frequently Asked Questions</h3>
              <p className="mpf-city-guide__lead" style={{ marginBottom: 0 }}>
                Common questions and answers for homebuyers exploring properties in {cityName}.
              </p>

              <div className="mpf-city-faqs-box">
                {validFaqs.map((faq, idx) => (
                  <div key={`${faq.question}-${idx}`} className="mpf-city-faq-row">
                    <h4 className="mpf-city-faq-q">
                      {idx + 1}. {faq.question}
                    </h4>
                    <p className="mpf-city-faq-a">
                      <strong>Ans:</strong> {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <div ref={bottomRef} className="mpf-city-bottom-band">
        <div className="mpf-container">
          <div className="mpf-city-check-box">
            <h3>What to Check Before Buying in {cityName}</h3>
            <p>
              Confirm the builder&apos;s delivery track record for under-construction projects.
              Verify carpet area against any quoted super built-up figure, review RERA registration
              details, and arrange an independent site visit before signing.
            </p>
          </div>

          <div className="mpf-city-cta-banner">
            <div>
              <h3>Find Your Ideal Property in {cityName}</h3>
              <p>
                Looking for apartments, villas, or commercial investments in {cityName}? Our advisory
                team can help shortlist RERA-verified projects tailored to your budget and preferred
                locality.
              </p>
            </div>
            <button
              type="button"
              className="mpf-city-cta-btn"
              onClick={() => onConsult?.(`Expert Callback — ${cityName}`)}
            >
              Talk to an expert
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
