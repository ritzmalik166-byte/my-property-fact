'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { asset } from '../data/mpfData';
import { formatCompactConfigLabel } from '../data/mpfLiveAdapters';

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
  isSaved = false,
  isCompared = false,
  onToggleSave,
  onToggleCompare,
  onViewDetails,
}) {
  const isHorizontal = variant === 'horizontal';
  const href = property.href || (property.slugURL ? `/${property.slugURL}` : '/projects');
  const badgeTone = resolveBadgeTone(property.badge, property.badgeTone);

  const rawTitle = String(property.title || '').trim();
  const rawAddr = String(property.address || property.location || '').trim();
  const displayTitle =
    rawAddr && !rawTitle.toLowerCase().includes(rawAddr.toLowerCase())
      ? `${rawTitle}, ${rawAddr}`
      : rawTitle;

  return (
    <motion.article
      className={`mpf-prop-card mpf-anim-card ${
        isHorizontal ? 'mpf-prop-card--horizontal' : ''
      }`}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 340, damping: 25 }}
    >
      <div className="mpf-prop-media">
        <Link
          href={href}
          className="mpf-prop-media-link"
          aria-label={`View ${property.title}`}
        >
          <img src={property.image} alt={property.title} />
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
          <motion.button
            type="button"
            className={`mpf-card-icon-btn ${isCompared ? 'mpf-card-icon-btn--active' : ''}`}
            aria-label={`Compare ${property.title}`}
            title="Compare property"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleCompare?.(property);
            }}
          >
            <img
              src={asset('2614e438e57fb42b.svg')}
              alt=""
              width={16}
              height={16}
              style={{ filter: isCompared ? 'brightness(0) invert(1)' : 'none' }}
            />
          </motion.button>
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
            <Link href={href} className="mpf-prop-title-link">
              {displayTitle}
            </Link>
          </h3>
          {property.developer ? (
            <div className="mpf-prop-dev">{property.developer}</div>
          ) : null}
        </div>

        <div className="mpf-prop-specs">
          <span className="mpf-prop-spec">
            <img src={asset('f43da23a3758a86d.svg')} alt="" width={14} height={14} />
            <span>{formatCompactConfigLabel(property.spec1, property.type)}</span>
          </span>
          <span className="mpf-prop-spec">
            <img src={asset('1d4ce4064024fe47.svg')} alt="" width={14} height={14} />
            <span>{property.spec2}</span>
          </span>
        </div>

        <div className="mpf-prop-price-row">
          <div className="mpf-prop-price">
            {property.pricePrefix}
            {property.priceSuffix ? <span>{property.priceSuffix}</span> : null}
          </div>
          {property.rating ? (
            <div className="mpf-prop-rating">
              <img src={asset('fb85ee8cc664c5de.svg')} alt="" width={14} height={14} />
              <strong>{property.rating}</strong>
              {property.ratingOut ? <span>{property.ratingOut}</span> : null}
            </div>
          ) : null}
        </div>

        <Link
          href={href}
          className="mpf-card-cta-btn"
          title={`View ${property.title} on My Property Fact`}
        >
          View Property Details
        </Link>
      </div>
    </motion.article>
  );
}
