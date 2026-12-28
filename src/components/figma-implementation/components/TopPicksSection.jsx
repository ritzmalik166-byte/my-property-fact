'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import Split from './MpfSplit';
import { MpfPriceText } from './PropertyCard';
import { TOP_PICK, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateImageMaskReveal, animateSectionCards, animateSectionHeader, animateStaggerElements } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function TopPicksSection({ topPick = TOP_PICK, onScheduleVisit }) {
  const item = topPick || TOP_PICK;
  const href = item.href || (item.slugURL ? `/mpf/${item.slugURL}` : '/mpf/projects');
  const linkTabProps =
    href !== '/mpf/projects'
      ? { target: '_blank', rel: 'noopener noreferrer' }
      : {};

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionHeader(el);
    animateSectionCards(el, '.mpf-top-pick-card', 0.04, { y: 26, duration: 0.85 });
    animateImageMaskReveal(el, '.mpf-top-pick-media img', {
      direction: 'left',
      scale: 1.09,
      duration: 1.05,
    });
    animateStaggerElements(el, '.mpf-metric-box, .mpf-tag-chip', {
      y: 16,
      duration: 0.72,
      stagger: 0.05,
    });
  }, []);

  return (
    <section ref={sectionRef} className="mpf-top-picks" id="top-picks">
      <div className="mpf-container">
        <p className="mpf-eyebrow">FEATURED PICK</p>
        <Split
          as="h2"
          text="My Property Fact’s Top Picks"
          by="words"
          className="mpf-section-title"
          style={{ marginBottom: 30 }}
        />

        <article className="mpf-top-pick-card">
          <div className="mpf-top-pick-media">
            <Link href={href} className="mpf-prop-media-link" aria-label={`View ${item.title}`} {...linkTabProps}>
              <img src={item.image} alt={item.title} />
            </Link>
            <motion.div
              className="mpf-prestige-badge"
              whileHover={{ scale: 1.04, y: -1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 24 }}
            >
              <img src={asset('644bc4c2b4192652.svg')} alt="" width={11} height={14} />
              <span>{item.badge}</span>
            </motion.div>
          </div>

          <div className="mpf-top-pick-body">
            <div className="mpf-top-pick-head">
              <div>
                <div className="mpf-top-pick-loc">
                  <img src={asset('501e71a589f043e9.svg')} alt="" width={10} height={13} />
                  <span>{item.location}</span>
                </div>
                <h3 className="mpf-top-pick-name">
                  <Link href={href} className="mpf-prop-title-link" {...linkTabProps}>
                    {item.title}
                  </Link>
                </h3>
                <div className="mpf-top-pick-dev">{item.developer}</div>
              </div>

              <div className="mpf-top-pick-price-box">
                <div className="mpf-starting-label">{item.priceLabel}</div>
                <div className="mpf-top-pick-price">
                  <MpfPriceText
                    pricePrefix={item.pricePrefix}
                    priceSuffix={item.priceSuffix}
                    price={item.price}
                  />
                </div>
              </div>
            </div>

            <div className="mpf-divider-subtle" />

            <div className="mpf-top-pick-metrics">
              <div className="mpf-metric-box">
                <div className="mpf-metric-label">{item.possessionLabel}</div>
                <div className="mpf-metric-val">{item.possession}</div>
              </div>
              <div className="mpf-metric-box">
                <div className="mpf-metric-label">{item.configurationLabel}</div>
                <div className="mpf-metric-val">{item.configuration}</div>
              </div>
            </div>

            <div className="mpf-tag-chips">
              {(item.tags || []).map((tag) => (
                <motion.span
                  key={tag}
                  className="mpf-tag-chip"
                  whileHover={{ y: -2, scale: 1.03 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                >
                  {tag}
                </motion.span>
              ))}
            </div>

            <div className="mpf-divider-subtle" />

            <div className="mpf-top-pick-actions">
              <Link
                href={href}
                className="mpf-btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}
                {...linkTabProps}
              >
                View Property Details
              </Link>
              <motion.button
                type="button"
                className="mpf-btn-outline"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onScheduleVisit(`Schedule Visit: ${item.title}`)}
              >
                Schedule a Visit
              </motion.button>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
