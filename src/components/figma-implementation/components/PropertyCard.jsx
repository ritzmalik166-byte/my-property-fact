'use client';

import { Heart } from 'lucide-react';
import { asset } from '../data/mpfData';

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

  return (
    <article
      className={`mpf-prop-card mpf-anim-card ${
        isHorizontal ? 'mpf-prop-card--horizontal' : ''
      }`}
    >
      <div className="mpf-prop-media">
        <img src={property.image} alt={property.title} />

        <div className="mpf-prop-badge">
          <span className="mpf-prop-badge-star" aria-hidden="true">
            ★
          </span>
          <span>{property.badge}</span>
        </div>

        <div className="mpf-prop-floating-btns">
          <button
            type="button"
            className={`mpf-card-icon-btn ${isCompared ? 'mpf-card-icon-btn--active' : ''}`}
            aria-label={`Compare ${property.title}`}
            title="Compare property"
            onClick={() => onToggleCompare?.(property)}
          >
            <img
              src={asset('f803ad1000f98e4d.svg')}
              alt=""
              width={14}
              height={14}
              style={{ filter: isCompared ? 'brightness(0) invert(1)' : 'none' }}
            />
          </button>
          <button
            type="button"
            className={`mpf-card-icon-btn ${isSaved ? 'mpf-card-icon-btn--active' : ''}`}
            aria-label={`Save ${property.title}`}
            title="Shortlist property"
            onClick={() => onToggleSave?.(property)}
          >
            <Heart
              size={14}
              fill={isSaved ? 'currentColor' : 'none'}
              strokeWidth={2}
            />
          </button>
        </div>
      </div>

      <div className="mpf-prop-body">
        <div>
          <h3 className="mpf-prop-title">{property.title}</h3>
          <div className="mpf-prop-dev">{property.developer}</div>
        </div>

        <div className="mpf-prop-specs">
          <span className="mpf-prop-spec">
            <img src={asset('183155249a8c7a88.svg')} alt="" width={14} height={14} />
            <span>{property.spec1}</span>
          </span>
          <span className="mpf-prop-spec">
            <img src={asset('f43da23a3758a86d.svg')} alt="" width={14} height={14} />
            <span>{property.spec2}</span>
          </span>
        </div>

        <div className="mpf-prop-price-row">
          <div className="mpf-prop-price">
            {property.pricePrefix}
            <span>{property.priceSuffix}</span>
          </div>
          <div className="mpf-prop-rating">
            <img src={asset('1d4ce4064024fe47.svg')} alt="" width={13} height={13} />
            <strong>{property.rating}</strong>
            <span>{property.ratingOut}</span>
          </div>
        </div>

        <button
          type="button"
          className="mpf-card-cta-btn"
          onClick={() => onViewDetails?.(property)}
        >
          View Property Details
        </button>
      </div>
    </article>
  );
}
