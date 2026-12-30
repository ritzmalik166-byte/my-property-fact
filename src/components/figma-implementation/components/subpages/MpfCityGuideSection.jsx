'use client';

import { useEffect, useRef, useState } from 'react';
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

function MpfCityExpandableHtml({
  html,
  bodyClassName = 'mpf-city-guide__html',
  boxClassName = '',
  fadeSurface = 'sand',
}) {
  const innerRef = useRef(null);
  const toggleRef = useRef(null);
  const rafRef = useRef(0);
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const [fullHeight, setFullHeight] = useState(0);

  useEffect(() => {
    setExpanded(false);
  }, [html]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return undefined;

    const measure = () => {
      const h = el.scrollHeight;
      setFullHeight(h);
      setCanExpand(h > CITY_COLLAPSED_HEIGHT + 12);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [html]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (typeof window !== 'undefined' && ScrollTrigger?.refresh) {
        ScrollTrigger.refresh();
      }
    }, 520);
    return () => clearTimeout(timer);
  }, [expanded]);

  const handleToggle = () => {
    if (!expanded) {
      setExpanded(true);
      return;
    }

    const btn = toggleRef.current;
    if (!btn || typeof window === 'undefined') {
      setExpanded(false);
      return;
    }

    // Keep the Read More / Read Less button anchored in view while content above shrinks
    const beforeTop = btn.getBoundingClientRect().top;
    const desiredTop = Math.min(Math.max(beforeTop, 110), Math.max(140, window.innerHeight - 96));

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    let cancelled = false;
    const stopAnchoring = () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('wheel', stopAnchoring);
      window.removeEventListener('touchmove', stopAnchoring);
    };

    window.addEventListener('wheel', stopAnchoring, { passive: true, once: true });
    window.addEventListener('touchmove', stopAnchoring, { passive: true, once: true });

    setExpanded(false);

    const startTime = performance.now();
    const stepAnchor = () => {
      if (cancelled || !toggleRef.current) {
        stopAnchoring();
        return;
      }
      const curTop = toggleRef.current.getBoundingClientRect().top;
      const delta = curTop - desiredTop;
      if (Math.abs(delta) > 0.75) {
        window.scrollBy(0, delta);
      }
      if (performance.now() - startTime < 560) {
        rafRef.current = requestAnimationFrame(stepAnchor);
      } else {
        stopAnchoring();
      }
    };

    rafRef.current = requestAnimationFrame(stepAnchor);
  };

  if (!html) return null;

  const isCollapsed = canExpand && !expanded;
  const maxHeight = canExpand
    ? isCollapsed
      ? `${CITY_COLLAPSED_HEIGHT}px`
      : `${Math.max(fullHeight, CITY_COLLAPSED_HEIGHT)}px`
    : undefined;

  return (
    <div className={`mpf-city-expand ${boxClassName}`.trim()}>
      <div
        className={`mpf-city-expand__clip mpf-city-expand__clip--${fadeSurface}${
          isCollapsed ? ' is-collapsed' : ''
        }`}
        style={maxHeight ? { maxHeight } : undefined}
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
