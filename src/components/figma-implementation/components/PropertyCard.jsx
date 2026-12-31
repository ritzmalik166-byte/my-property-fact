'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { buildGalleryImageUrl, DEFAULT_PROJECT_CARD_IMAGE } from '@/lib/projectImageUrl';
import { loadNearbyBenefitCatalog, resolveNearbyBenefitMeta } from '@/lib/projectCardHelpers';
import { formatDistanceKm } from '@/lib/utils';
import { asset } from '../data/mpfData';
import { formatCompactConfigLabel } from '../data/mpfLiveAdapters';

const API_BASE = String(process.env.NEXT_PUBLIC_API_URL || '').trim();
const projectDetailCache = new Map();
const projectDetailInflight = new Map();
const MAX_CONCURRENT_DETAIL_FETCHES = 3;
let activeDetailFetches = 0;
const detailFetchQueue = [];

function runQueuedDetailTask(task) {
  return new Promise((resolve) => {
    const start = () => {
      activeDetailFetches += 1;
      Promise.resolve()
        .then(task)
        .then(resolve, () => resolve(null))
        .finally(() => {
          activeDetailFetches = Math.max(0, activeDetailFetches - 1);
          const next = detailFetchQueue.shift();
          if (next) next();
        });
    };

    if (activeDetailFetches < MAX_CONCURRENT_DETAIL_FETCHES) {
      start();
    } else {
      detailFetchQueue.push(start);
    }
  });
}

async function fetchProjectDetailOnce(key) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 8000) : null;
  try {
    const res = await fetch(`${API_BASE}projects/get/${encodeURIComponent(key)}`, {
      ...(controller ? { signal: controller.signal } : {}),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data && typeof data === 'object' ? data : null;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function fetchProjectDetailCached(slug) {
  const key = String(slug || '').trim();
  if (!key || !API_BASE) return Promise.resolve(null);
  if (projectDetailCache.has(key)) {
    return Promise.resolve(projectDetailCache.get(key));
  }
  if (projectDetailInflight.has(key)) {
    return projectDetailInflight.get(key);
  }

  const req = runQueuedDetailTask(async () => {
    let data = await fetchProjectDetailOnce(key);
    if (!data) {
      await new Promise((r) => setTimeout(r, 200));
      data = await fetchProjectDetailOnce(key);
    }
    if (data) {
      projectDetailCache.set(key, data);
    }
    return data;
  }).finally(() => {
    projectDetailInflight.delete(key);
  });

  projectDetailInflight.set(key, req);
  return req;
}

function parseApiBenefits(rawBenefits = []) {
  const parsed = [];
  for (const item of Array.isArray(rawBenefits) ? rawBenefits : []) {
    const rawName = String(item?.benefitName || '').trim();
    const rawDist = formatDistanceKm(item?.distance);
    if (!rawName) continue;

    // Handle legacy semicolon-packed entries gracefully
    if (rawName.includes(';')) {
      const parts = rawName
        .split(';')
        .map((p) => p.trim())
        .filter(Boolean);
      for (const part of parts) {
        const inline = part.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
        if (inline && /\d|km|m|min/i.test(inline[2])) {
          parsed.push({
            name: inline[1].trim(),
            distance: formatDistanceKm(inline[2].replace(/\bKM\b/gi, 'Km')),
          });
        } else {
          parsed.push({ name: part, distance: '' });
        }
      }
      continue;
    }

    parsed.push({ name: rawName, distance: rawDist });
  }
  return parsed;
}

function dedupeSlides(urls = []) {
  const out = [];
  for (const raw of urls) {
    const url = String(raw || '').trim();
    if (!url || url === DEFAULT_PROJECT_CARD_IMAGE) continue;
    if (!out.includes(url)) out.push(url);
  }
  return out.length ? out : [DEFAULT_PROJECT_CARD_IMAGE];
}

export function MpfPriceText({
  pricePrefix,
  priceSuffix,
  price,
  wrapSuffix = false,
}) {
  const cleanText = (v) => String(v ?? '').replace(/\*/g, '').trim();
  const isUnpriced = (v) => !v || /on\s*request|n\/?a|tbd|call/i.test(v);

  if (pricePrefix != null && String(pricePrefix).trim() !== '') {
    const cleanPrefix = cleanText(pricePrefix);
    if (isUnpriced(cleanPrefix)) {
      return <>{cleanPrefix || 'On request'}</>;
    }
    const suffixText = cleanText(priceSuffix);
    return (
      <>
        {cleanPrefix}
        <sup className="mpf-price-asterisk">*</sup>
        {suffixText ? (wrapSuffix ? <span>{suffixText}</span> : ` ${suffixText}`) : null}
      </>
    );
  }

  const cleanFull = cleanText(price);
  if (isUnpriced(cleanFull)) {
    return <>{cleanFull || 'On Request'}</>;
  }
  const onwardsMatch = cleanFull.match(/^(.*?)\s+(onwards\.?)$/i);
  if (onwardsMatch) {
    const main = onwardsMatch[1].trim();
    const tail = onwardsMatch[2].trim();
    return (
      <>
        {main}
        <sup className="mpf-price-asterisk">*</sup>
        {wrapSuffix ? <span>{tail}</span> : ` ${tail}`}
      </>
    );
  }
  return (
    <>
      {cleanFull}
      <sup className="mpf-price-asterisk">*</sup>
    </>
  );
}

function resolveBadgeTone(badge, explicitTone) {
  if (explicitTone) return explicitTone;
  const normalized = String(badge || '').trim().toLowerCase();
  if (/ready|completed/.test(normalized)) return 'ready';
  if (/under\s*construction/.test(normalized)) return 'construction';
  if (/new\s*launch/.test(normalized)) return 'launch';
  if (/ultra\s*luxury|luxury/.test(normalized)) return 'luxury';
  if (/possession\s*soon/.test(normalized)) return 'soon';
  if (/affordable/.test(normalized)) return 'affordable';
  return 'default';
}

const NEARBY_ICON_SYNONYMS = [
  [/metro|rapid\s*rail/i, 'metro station'],
  [/hospital|clinic|medical|healthcare/i, 'hospital'],
  [/school|public\s*school|convent|academy|vidya/i, 'school'],
  [/university|college|institute|polytechnic/i, 'college'],
  [/expressway|highway|bypass|\bnh[-\s]?\d|\broad\b|marg/i, 'highway'],
  [/it\s*park|tech\s*park|corporate\s*park|business\s*park|cyber|sez/i, 'it park'],
  [/stadium|sports|golf|boxing|complex|club/i, 'sports complex'],
  [/mall|city\s*cent(?:er|re)|galleria|plaza|emporium/i, 'mall'],
  [/market|bazaar|shopping|chowk/i, 'local market'],
  [/railway|junction/i, 'railway station'],
  [/airport|\bigi\b/i, 'airport'],
  [/bus\s*(?:depot|stand|terminal|stop)/i, 'bus depot'],
  [/temple|mandir|ashram/i, 'temple'],
  [/mosque|masjid/i, 'mosque'],
  [/church|cathedral/i, 'church'],
  [/cinema|theater|theatre|multiplex|pvr|inox/i, 'theater'],
  [/petrol|fuel|cng/i, 'petrol pump'],
  [/post\s*office/i, 'post office'],
  [/\bpark\b|garden|greens/i, 'park'],
];

function resolveNearbyBenefitMetaSmart(name, catalog = []) {
  const direct = resolveNearbyBenefitMeta(name, catalog);
  if (direct?.icon || !Array.isArray(catalog) || !catalog.length) return direct;
  const text = String(name || '').trim();
  for (const [pattern, categoryKey] of NEARBY_ICON_SYNONYMS) {
    if (pattern.test(text)) {
      const viaSynonym = resolveNearbyBenefitMeta(categoryKey, catalog);
      if (viaSynonym?.icon) {
        return { ...viaSynonym, alt: text || viaSynonym.alt, title: text || viaSynonym.title };
      }
    }
  }
  return direct;
}

export default function PropertyCard({
  property,
  variant = 'vertical',
  richListingCard = false,
  initialNearbyCatalog = [],
  isSaved = false,
  isCompared = false,
  onToggleSave,
  onToggleCompare,
  onViewDetails,
}) {
  const isHorizontal = variant === 'horizontal';
  const slug = String(property.slugURL || '').trim();
  const href = property.href || (slug ? `/mpf/${slug}` : '/mpf/projects');
  const opensNewTab = Boolean(slug) && href !== '/mpf/projects';
  const linkTabProps = opensNewTab
    ? { target: '_blank', rel: 'noopener noreferrer' }
    : {};
  const badgeTone = resolveBadgeTone(property.badge, property.badgeTone);

  const rawTitle = String(property.title || '').trim();
  const rawAddr = String(property.address || property.location || '').trim();
  const displayTitle =
    rawAddr && !rawTitle.toLowerCase().includes(rawAddr.toLowerCase())
      ? `${rawTitle}, ${rawAddr}`
      : rawTitle;

  const hasPreEnrichedBenefits = Array.isArray(property.locationBenefits);
  const preEnrichedGalleryUrls = useMemo(
    () =>
      slug && Array.isArray(property.galleryImageNames)
        ? property.galleryImageNames
            .map((name) => buildGalleryImageUrl(slug, name))
            .filter(Boolean)
        : [],
    [slug, property.galleryImageNames]
  );

  const baseSlides = useMemo(
    () => dedupeSlides([property.image, property.bannerImage, ...preEnrichedGalleryUrls]),
    [property.image, property.bannerImage, preEnrichedGalleryUrls]
  );

  const [slides, setSlides] = useState(baseSlides);
  const [activeSlide, setActiveSlide] = useState(0);
  const [failedSlides, setFailedSlides] = useState({});
  const [failedNearbyIcons, setFailedNearbyIcons] = useState({});
  const [apiDetail, setApiDetail] = useState(() =>
    slug && projectDetailCache.has(slug) ? projectDetailCache.get(slug) : null
  );
  const [detailLoaded, setDetailLoaded] = useState(() =>
    Boolean(!richListingCard || !slug || hasPreEnrichedBenefits || (slug && projectDetailCache.has(slug)))
  );
  const [nearbyCatalog, setNearbyCatalog] = useState(() =>
    Array.isArray(initialNearbyCatalog) ? initialNearbyCatalog : []
  );

  useEffect(() => {
    setSlides(baseSlides);
    setActiveSlide(0);
    setFailedSlides({});
  }, [baseSlides]);

  useEffect(() => {
    if (!richListingCard) return undefined;
    let cancelled = false;

    if (!nearbyCatalog.length) {
      loadNearbyBenefitCatalog().then((catalog) => {
        if (!cancelled && Array.isArray(catalog) && catalog.length) {
          setNearbyCatalog(catalog);
        }
      });
    }

    if (hasPreEnrichedBenefits) {
      setDetailLoaded(true);
      return () => {
        cancelled = true;
      };
    }

    if (!slug) {
      setDetailLoaded(true);
      return () => {
        cancelled = true;
      };
    }

    if (projectDetailCache.has(slug)) {
      const cached = projectDetailCache.get(slug);
      setApiDetail(cached);
      const galleryUrls = (Array.isArray(cached?.galleryImages) ? cached.galleryImages : [])
        .map((img) =>
          buildGalleryImageUrl(slug, img?.imageName || img?.image || img?.galleyImage)
        )
        .filter(Boolean);
      if (galleryUrls.length) {
        setSlides(dedupeSlides([property.image, property.bannerImage, ...galleryUrls]));
      }
      setDetailLoaded(true);
      return () => {
        cancelled = true;
      };
    }

    setDetailLoaded(false);
    fetchProjectDetailCached(slug)
      .then((data) => {
        if (cancelled) return;
        if (data) {
          setApiDetail(data);
          const galleryUrls = (Array.isArray(data.galleryImages) ? data.galleryImages : [])
            .map((img) =>
              buildGalleryImageUrl(slug, img?.imageName || img?.image || img?.galleyImage)
            )
            .filter(Boolean);
          if (galleryUrls.length) {
            setSlides(dedupeSlides([property.image, property.bannerImage, ...galleryUrls]));
          }
        }
      })
      .finally(() => {
        if (!cancelled) {
          setDetailLoaded(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [richListingCard, slug, property.image, property.bannerImage, hasPreEnrichedBenefits, nearbyCatalog.length]);

  const nearbyItems = useMemo(() => {
    if (!richListingCard) return [];
    const rawList = Array.isArray(apiDetail?.locationBenefits)
      ? apiDetail.locationBenefits
      : Array.isArray(apiDetail?.projectLocationBenefitList)
        ? apiDetail.projectLocationBenefitList
        : Array.isArray(property.locationBenefits)
          ? property.locationBenefits
          : [];
    if (!rawList.length) return [];
    return parseApiBenefits(rawList)
      .slice(0, isHorizontal ? 6 : 5)
      .map((item) => {
        const meta = resolveNearbyBenefitMetaSmart(item.name, nearbyCatalog);
        return {
          name: item.name,
          distance: item.distance,
          icon: meta.icon,
          alt: meta.alt,
        };
      });
  }, [richListingCard, apiDetail, property.locationBenefits, nearbyCatalog, isHorizontal]);

  const activeImageSrc = failedSlides[activeSlide]
    ? DEFAULT_PROJECT_CARD_IMAGE
    : slides[activeSlide] || property.image || DEFAULT_PROJECT_CARD_IMAGE;

  const hasMultipleSlides = slides.length > 1;

  const handlePrevSlide = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (slides.length <= 1) return;
      setActiveSlide((idx) => (idx === 0 ? slides.length - 1 : idx - 1));
    },
    [slides.length]
  );

  const handleNextSlide = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (slides.length <= 1) return;
      setActiveSlide((idx) => (idx === slides.length - 1 ? 0 : idx + 1));
    },
    [slides.length]
  );

  const reraValue = String(
    apiDetail?.reraNo || apiDetail?.reraNumber || property.rera || ''
  ).trim();
  const categoryUpper = String(
    property.propertyTypeName || property.category || property.type || 'Residential'
  ).toUpperCase();
  const locationSubtitle =
    String(property.location || '').trim() ||
    [property.projectLocality, property.cityName].filter(Boolean).join(', ');
  const enrichedProperty = useMemo(
    () => (reraValue ? { ...property, rera: reraValue } : property),
    [property, reraValue]
  );

  if (richListingCard) {
    return (
      <article
        className={`mpf-prop-card mpf-anim-card mpf-rich-card ${
          isHorizontal ? 'mpf-rich-card--list' : 'mpf-rich-card--grid'
        }`}
      >
        <div className="mpf-prop-media mpf-rich-card__media">
          <Link
            href={href}
            className="mpf-prop-media-link"
            aria-label={`View ${property.title}`}
            {...linkTabProps}
          >
            <img
              src={activeImageSrc}
              alt={`${property.title}${hasMultipleSlides ? ` — photo ${activeSlide + 1}` : ''}`}
              onError={() => {
                setFailedSlides((prev) =>
                  prev[activeSlide] ? prev : { ...prev, [activeSlide]: true }
                );
              }}
            />
          </Link>

          <span className="mpf-rich-card__type-pill">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M9 7h2M9 11h2M9 15h2M15 9h3a2 2 0 0 1 2 2v10M3 21h18"
                stroke="var(--mpf-star-yellow)"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{categoryUpper}</span>
          </span>

          {hasMultipleSlides ? (
            <>
              <button
                type="button"
                className="mpf-rich-card__carousel-btn mpf-rich-card__carousel-btn--prev"
                aria-label={`Previous photo of ${property.title}`}
                onClick={handlePrevSlide}
              >
                <ChevronLeft size={16} strokeWidth={2.2} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="mpf-rich-card__carousel-btn mpf-rich-card__carousel-btn--next"
                aria-label={`Next photo of ${property.title}`}
                onClick={handleNextSlide}
              >
                <ChevronRight size={16} strokeWidth={2.2} aria-hidden="true" />
              </button>
            </>
          ) : null}

          {property.badge ? (
            <div className={`mpf-prop-badge mpf-prop-badge--${badgeTone}`}>
              <img src={asset('f803ad1000f98e4d.svg')} alt="" width={12} height={12} />
              <span>{property.badge}</span>
            </div>
          ) : null}

          <div className="mpf-prop-floating-btns">
            <Link
              href={href}
              className="mpf-card-icon-btn"
              aria-label={`View ${property.title}`}
              title={`View ${property.title}`}
              {...linkTabProps}
            >
              <img
                src={asset('2614e438e57fb42b.svg')}
                alt=""
                width={15}
                height={15}
              />
            </Link>
            <button
              type="button"
              className={`mpf-card-icon-btn ${isSaved ? 'mpf-card-icon-btn--active' : ''}`}
              aria-label={isSaved ? `Remove ${property.title} from shortlist` : `Shortlist ${property.title}`}
              title={isSaved ? 'Shortlisted' : 'Shortlist property'}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleSave?.(enrichedProperty);
              }}
            >
              <img
                src={asset('183155249a8c7a88.svg')}
                alt=""
                width={15}
                height={15}
                style={{ filter: isSaved ? 'brightness(0) invert(1)' : 'none' }}
              />
            </button>
          </div>
        </div>

        <div className="mpf-rich-card__body">
          <div className="mpf-rich-card__head">
            <h3 className="mpf-rich-card__title" title={displayTitle}>
              <Link href={href} className="mpf-prop-title-link" {...linkTabProps}>
                {displayTitle}
              </Link>
            </h3>
            <p className={`mpf-rich-card__sub ${!locationSubtitle ? 'mpf-rich-card__sub--muted' : ''}`}>
              {locationSubtitle || 'Location information being updated'}
            </p>

            <div className="mpf-prop-specs mpf-rich-card__specs">
              <span className="mpf-prop-spec">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="mpf-prop-spec-icon"
                >
                  <path
                    d="M4 20V8l8-4 8 4v12"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9 20v-6h6v6"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{formatCompactConfigLabel(property.spec1, property.type) || 'Information being updated'}</span>
              </span>
              <span className="mpf-prop-spec">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="mpf-prop-spec-icon"
                >
                  <path
                    d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9 12l2 2 4-4"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{reraValue ? 'RERA Approved' : property.spec2 || 'Information being updated'}</span>
              </span>
            </div>
          </div>

          <div className="mpf-rich-card__nearby">
            <span className="mpf-rich-card__nearby-label">Near by:</span>
            {nearbyItems.length > 0 ? (
              <ul className="mpf-rich-card__nearby-list">
                {nearbyItems.map((item, idx) => (
                  <li key={`${item.name}-${idx}`} className="mpf-rich-card__nearby-row">
                    <span className="mpf-rich-card__nearby-left">
                      {item.icon && !failedNearbyIcons[item.icon] ? (
                        <img
                          src={item.icon}
                          alt={item.alt}
                          width={16}
                          height={16}
                          loading="lazy"
                          className="mpf-rich-card__nearby-icon"
                          onError={() => {
                            setFailedNearbyIcons((prev) =>
                              prev[item.icon] ? prev : { ...prev, [item.icon]: true }
                            );
                          }}
                        />
                      ) : (
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                          className="mpf-rich-card__nearby-fallback-icon"
                        >
                          <path
                            d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11Z"
                            stroke="currentColor"
                            strokeWidth="1.7"
                          />
                          <circle cx="12" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.7" />
                        </svg>
                      )}
                      <span className="mpf-rich-card__nearby-name">{item.name}</span>
                    </span>
                    <span className="mpf-rich-card__nearby-dist">
                      {item.distance || 'Nearby'}
                    </span>
                  </li>
                ))}
              </ul>
            ) : !detailLoaded ? (
              <div className="mpf-rich-card__nearby-skeleton" aria-hidden="true">
                <span className="mpf-rich-card__skeleton-line" />
                <span className="mpf-rich-card__skeleton-line mpf-rich-card__skeleton-line--short" />
                <span className="mpf-rich-card__skeleton-line" />
              </div>
            ) : (
              <p className="mpf-rich-card__nearby-empty">Information being updated</p>
            )}
          </div>

          <div className="mpf-rich-card__footer">
            <div className="mpf-prop-price mpf-rich-card__price">
              <MpfPriceText
                pricePrefix={property.pricePrefix}
                priceSuffix={property.priceSuffix}
                price={property.price}
                wrapSuffix
              />
            </div>

            <div className="mpf-rich-card__actions">
              <button
                type="button"
                className="mpf-rich-card__btn mpf-rich-card__btn--primary"
                onClick={() => onViewDetails?.(enrichedProperty)}
              >
                Enquiry
              </button>
              <Link
                href={href}
                className="mpf-rich-card__btn mpf-rich-card__btn--outline"
                title={`Explore ${property.title} on My Property Fact`}
                {...linkTabProps}
              >
                Click to Explore
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`mpf-prop-card mpf-anim-card ${
        isHorizontal ? 'mpf-prop-card--horizontal' : ''
      }`}
    >
      <div className="mpf-prop-media">
        <Link
          href={href}
          className="mpf-prop-media-link"
          aria-label={`View ${property.title}`}
          {...linkTabProps}
        >
          <img
            src={property.image || DEFAULT_PROJECT_CARD_IMAGE}
            alt={property.title}
            onError={(e) => {
              if (!e.currentTarget.dataset.fbUsed) {
                e.currentTarget.dataset.fbUsed = '1';
                e.currentTarget.src = DEFAULT_PROJECT_CARD_IMAGE;
              }
            }}
          />
        </Link>

        {property.badge && (
          <div className={`mpf-prop-badge mpf-prop-badge--${badgeTone}`}>
            <img
              src={asset('f803ad1000f98e4d.svg')}
              alt=""
              width={12}
              height={12}
            />
            <span>{property.badge}</span>
          </div>
        )}

        <div className="mpf-prop-floating-btns">
          <Link
            href={href}
            className="mpf-card-icon-btn"
            aria-label={`View ${property.title}`}
            title={`View ${property.title}`}
            {...linkTabProps}
          >
            <img
              src={asset('2614e438e57fb42b.svg')}
              alt=""
              width={16}
              height={16}
            />
          </Link>
          <motion.button
            type="button"
            className={`mpf-card-icon-btn ${isSaved ? 'mpf-card-icon-btn--active' : ''}`}
            aria-label={`Save ${property.title}`}
            title="Shortlist property"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleSave?.(property);
            }}
          >
            <img
              src={asset('183155249a8c7a88.svg')}
              alt=""
              width={16}
              height={16}
              style={{ filter: isSaved ? 'brightness(0) invert(1)' : 'none' }}
            />
          </motion.button>
        </div>
      </div>

      <div className="mpf-prop-body">
        <div>
          <h3 className="mpf-prop-title" title={displayTitle}>
            <Link href={href} className="mpf-prop-title-link" {...linkTabProps}>
              {displayTitle}
            </Link>
          </h3>
          {property.developer ? (
            <div className="mpf-prop-dev">{property.developer}</div>
          ) : null}
        </div>

        <div className="mpf-prop-specs">
          <span className="mpf-prop-spec">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="mpf-prop-spec-icon"
            >
              <path
                d="M4 20V8l8-4 8 4v12"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M9 20v-6h6v6"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </svg>
            <span>{formatCompactConfigLabel(property.spec1, property.type) || 'Information being updated'}</span>
          </span>
          <span className="mpf-prop-spec">
            <img src={asset('1d4ce4064024fe47.svg')} alt="" width={15} height={15} />
            <span>{property.spec2 || 'Information being updated'}</span>
          </span>
        </div>

        <div
          className={`mpf-prop-price-row ${
            /\/projects(\/|$)/i.test(href) ? 'mpf-prop-price-row--bordered' : ''
          }`}
        >
          <div className="mpf-prop-price">
            <MpfPriceText
              pricePrefix={property.pricePrefix}
              priceSuffix={property.priceSuffix}
              price={property.price}
              wrapSuffix
            />
          </div>
        </div>

        <Link
          href={href}
          className="mpf-card-cta-btn"
          title={`View ${property.title} on My Property Fact`}
          {...linkTabProps}
        >
          View Property Details
        </Link>
      </div>
    </article>
  );
}
