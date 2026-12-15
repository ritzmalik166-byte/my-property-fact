'use client';

import { motion } from 'framer-motion';
import Split from './MpfSplit';
import { TOP_PICK, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function TopPicksSection({ onViewDetails, onScheduleVisit }) {
  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionHeader(el);
    animateSectionCards(el, '.mpf-top-pick-card, .mpf-metric-box, .mpf-tag-chip', 0.06);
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

        <motion.article
          className="mpf-top-pick-card"
          whileHover={{ y: -4 }}
          transition={{ type: 'spring', stiffness: 330, damping: 25 }}
        >
          <div className="mpf-top-pick-media">
            <img src={TOP_PICK.image} alt={TOP_PICK.title} />
            <motion.div
              className="mpf-prestige-badge"
              whileHover={{ scale: 1.04, y: -1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 24 }}
            >
              <img src={asset('644bc4c2b4192652.svg')} alt="" width={11} height={14} />
              <span>{TOP_PICK.badge}</span>
            </motion.div>
          </div>

          <div className="mpf-top-pick-body">
            <div className="mpf-top-pick-head">
              <div>
                <div className="mpf-top-pick-loc">
                  <img src={asset('501e71a589f043e9.svg')} alt="" width={10} height={13} />
                  <span>{TOP_PICK.location}</span>
                </div>
                <h3 className="mpf-top-pick-name">{TOP_PICK.title}</h3>
                <div className="mpf-top-pick-dev">{TOP_PICK.developer}</div>
              </div>

              <div className="mpf-top-pick-price-box">
                <div className="mpf-starting-label">{TOP_PICK.priceLabel}</div>
                <div className="mpf-top-pick-price">{TOP_PICK.price}</div>
              </div>
            </div>

            <div className="mpf-divider-subtle" />

            <div className="mpf-top-pick-metrics">
              <div className="mpf-metric-box">
                <div className="mpf-metric-label">{TOP_PICK.possessionLabel}</div>
                <div className="mpf-metric-val">{TOP_PICK.possession}</div>
              </div>
              <div className="mpf-metric-box">
                <div className="mpf-metric-label">{TOP_PICK.configurationLabel}</div>
                <div className="mpf-metric-val">{TOP_PICK.configuration}</div>
              </div>
            </div>

            <div className="mpf-tag-chips">
              {TOP_PICK.tags.map((tag) => (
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
              <motion.button
                type="button"
                className="mpf-btn-primary"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onViewDetails(TOP_PICK)}
              >
                View Property Details
              </motion.button>
              <motion.button
                type="button"
                className="mpf-btn-outline"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onScheduleVisit(`Schedule Visit: ${TOP_PICK.title}`)}
              >
                Schedule a Visit
              </motion.button>
            </div>
          </div>
        </motion.article>
      </div>
    </section>
  );
}
