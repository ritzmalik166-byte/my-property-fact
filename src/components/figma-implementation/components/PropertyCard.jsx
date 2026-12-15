'use client';

import { motion } from 'framer-motion';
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
    <motion.article
      className={`mpf-prop-card mpf-anim-card ${
        isHorizontal ? 'mpf-prop-card--horizontal' : ''
      }`}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 340, damping: 25 }}
    >
      <div className="mpf-prop-media">
        <img src={property.image} alt={property.title} />

        <div className="mpf-prop-badge">
          <img
            src={asset('f803ad1000f98e4d.svg')}
            alt=""
            width={12}
            height={12}
          />
          <span>{property.badge}</span>
        </div>

        <div className="mpf-prop-floating-btns">
          <motion.button
            type="button"
            className={`mpf-card-icon-btn ${isCompared ? 'mpf-card-icon-btn--active' : ''}`}
            aria-label={`Compare ${property.title}`}
            title="Compare property"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => onToggleCompare?.(property)}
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
            onClick={() => onToggleSave?.(property)}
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
          <h3 className="mpf-prop-title">{property.title}</h3>
          <div className="mpf-prop-dev">{property.developer}</div>
        </div>

        <div className="mpf-prop-specs">
          <span className="mpf-prop-spec">
            <img src={asset('f43da23a3758a86d.svg')} alt="" width={14} height={14} />
            <span>{property.spec1}</span>
          </span>
          <span className="mpf-prop-spec">
            <img src={asset('1d4ce4064024fe47.svg')} alt="" width={14} height={14} />
            <span>{property.spec2}</span>
          </span>
        </div>

        <div className="mpf-prop-price-row">
          <div className="mpf-prop-price">
            {property.pricePrefix}
            <span>{property.priceSuffix}</span>
          </div>
          <div className="mpf-prop-rating">
            <img src={asset('fb85ee8cc664c5de.svg')} alt="" width={14} height={14} />
            <strong>{property.rating}</strong>
            <span>{property.ratingOut}</span>
          </div>
        </div>

        <motion.button
          type="button"
          className="mpf-card-cta-btn"
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.985 }}
          onClick={() => onViewDetails?.(property)}
        >
          View Property Details
        </motion.button>
      </div>
    </motion.article>
  );
}
