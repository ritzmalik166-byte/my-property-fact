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

function fetchProjectDetailCached(slug) {
  const key = String(slug || '').trim();
  if (!key || !API_BASE) return Promise.resolve(null);
  if (projectDetailCache.has(key)) {
    return Promise.resolve(projectDetailCache.get(key));
  }
  if (projectDetailInflight.has(key)) {
    return projectDetailInflight.get(key);
  }

  const req = fetch(`${API_BASE}projects/get/${encodeURIComponent(key)}`)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data && typeof data === 'object') {
        projectDetailCache.set(key, data);
      }
      return data;
    })
    .catch(() => null)
    .finally(() => {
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

export default function PropertyCard({
  property,
  variant = 'vertical',
  richListingCard = false,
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

  const baseSlides = useMemo(
    () => dedupeSlides([property.image, property.bannerImage]),
    [property.image, property.bannerImage]
  );

  const [slides, setSlides] = useState(baseSlides);
  const [activeSlide, setActiveSlide] = useState(0);
  const [failedSlides, setFailedSlides] = useState({});
  const [apiDetail, setApiDetail] = useState(() =>
    slug && projectDetailCache.has(slug) ? projectDetailCache.get(slug) : null
  );
  const [nearbyCatalog, setNearbyCatalog] = useState([]);

  useEffect(() => {
    setSlides(baseSlides);
    setActiveSlide(0);
    setFailedSlides({});
  }, [baseSlides]);

  useEffect(() => {
    if (!richListingCard) return undefined;
    let cancelled = false;

    loadNearbyBenefitCatalog().then((catalog) => {
      if (!cancelled && Array.isArray(catalog)) {
        setNearbyCatalog(catalog);
      }
    });

    if (slug) {
      fetchProjectDetailCached(slug).then((data) => {
        if (cancelled || !data) return;
        setApiDetail(data);
        const galleryUrls = (Array.isArray(data.galleryImages) ? data.galleryImages : [])
          .map((img) =>
            buildGalleryImageUrl(slug, img?.imageName || img?.image || img?.galleyImage)
          )
          .filter(Boolean);
        setSlides(dedupeSlides([property.image, property.bannerImage, ...galleryUrls]));
      });
    }

    return () => {
      cancelled = true;
    };
  }, [richListingCard, slug, property.image, property.bannerImage]);

  const nearbyItems = useMemo(() => {
    if (!richListingCard || !apiDetail) return [];
    const rawList = Array.isArray(apiDetail.locationBenefits)
      ? apiDetail.locationBenefits
      : Array.isArray(apiDetail.projectLocationBenefitList)
        ? apiDetail.projectLocationBenefitList
        : [];
    return parseApiBenefits(rawList)
      .slice(0, isHorizontal ? 6 : 5)
      .map((item) => {
        const meta = resolveNearbyBenefitMeta(item.name, nearbyCatalog);
        return {
          name: item.name,
          distance: item.distance,
          icon: meta.icon,
          alt: meta.alt,
        };
      });
  }, [richListingCard, apiDetail, nearbyCatalog, isHorizontal]);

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
                stroke="#eab308"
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
            <button
              type="button"
              className={`mpf-card-icon-btn ${isCompared ? 'mpf-card-icon-btn--active' : ''}`}
              aria-label={isCompared ? `Remove ${property.title} from comparison` : `Compare ${property.title}`}
              title={isCompared ? 'Remove from comparison' : 'Add to compare'}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleCompare?.(enrichedProperty);
              }}
            >
              <img
                src={asset('2614e438e57fb42b.svg')}
                alt=""
                width={15}
                height={15}
                style={{ filter: isCompared ? 'brightness(0) invert(1)' : 'none' }}
              />
            </button>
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
            {locationSubtitle ? (
              <p className="mpf-rich-card__sub">{locationSubtitle}</p>
            ) : null}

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
                <span>{formatCompactConfigLabel(property.spec1, property.type)}</span>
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
                <span>{reraValue ? 'RERA Approved' : property.spec2}</span>
              </span>
            </div>
          </div>

          {nearbyItems.length > 0 ? (
            <div className="mpf-rich-card__nearby">
              <span className="mpf-rich-card__nearby-label">Near by:</span>
              <ul className="mpf-rich-card__nearby-list">
                {nearbyItems.map((item, idx) => (
                  <li key={`${item.name}-${idx}`} className="mpf-rich-card__nearby-row">
                    <span className="mpf-rich-card__nearby-left">
                      {item.icon ? (
                        <img
                          src={item.icon}
                          alt={item.alt}
                          width={16}
                          height={16}
                          loading="lazy"
                          className="mpf-rich-card__nearby-icon"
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
                    {item.distance ? (
                      <span className="mpf-rich-card__nearby-dist">{item.distance}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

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
                Get Details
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
            <span>{formatCompactConfigLabel(property.spec1, property.type)}</span>
          </span>
          <span className="mpf-prop-spec">
            <img src={asset('1d4ce4064024fe47.svg')} alt="" width={15} height={15} />
            <span>{property.spec2}</span>
          </span>
        </div>

        <div className="mpf-prop-price-row">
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
