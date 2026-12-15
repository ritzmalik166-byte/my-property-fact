'use client';

import Split from './MpfSplit';
import { TOP_PICK, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateSectionCards } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function TopPicksSection({ onViewDetails, onScheduleVisit }) {
  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionCards(el, '.mpf-top-pick-card', 0.1);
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
            <img src={TOP_PICK.image} alt={TOP_PICK.title} />
            <div className="mpf-prestige-badge">
              <img src={asset('644bc4c2b4192652.svg')} alt="" width={16} height={16} />
              <span>{TOP_PICK.badge}</span>
            </div>
          </div>

          <div className="mpf-top-pick-body">
            <div className="mpf-top-pick-head">
              <div>
                <div className="mpf-top-pick-loc">
                  <img src={asset('501e71a589f043e9.svg')} alt="" width={13} height={13} />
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
                <span key={tag} className="mpf-tag-chip">
                  {tag}
                </span>
              ))}
            </div>

            <div className="mpf-divider-subtle" />

            <div className="mpf-top-pick-actions">
              <button
                type="button"
                className="mpf-btn-primary"
                onClick={() => onViewDetails(TOP_PICK)}
              >
                View Property Details
              </button>
              <button
                type="button"
                className="mpf-btn-outline"
                onClick={() => onScheduleVisit(`Schedule Visit: ${TOP_PICK.title}`)}
              >
                Schedule a Visit
              </button>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
