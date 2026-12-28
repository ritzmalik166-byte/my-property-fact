'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { DEFAULT_PROJECT_CARD_IMAGE } from '@/lib/projectImageUrl';
import { asset } from '../data/mpfData';
import { formatCompactConfigLabel } from '../data/mpfLiveAdapters';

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
  isSaved = false,
  isCompared = false,
  onToggleSave,
  onToggleCompare,
  onViewDetails,
}) {
  const isHorizontal = variant === 'horizontal';
  const href = property.href || (property.slugURL ? `/mpf/${property.slugURL}` : '/mpf/projects');
  const opensNewTab = Boolean(property.slugURL) && href !== '/mpf/projects';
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
