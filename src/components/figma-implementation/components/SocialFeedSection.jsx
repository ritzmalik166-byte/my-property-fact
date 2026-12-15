'use client';

import { useState } from 'react';
import Split from './MpfSplit';
import { SOCIAL_FEEDS, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateSectionCards } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

const SOCIAL_TABS = [
  { id: 'all', label: 'All Feeds' },
  { id: 'instagram', label: 'Instagram Reels' },
  { id: 'youtube', label: 'YouTube Shorts' },
];

export default function SocialFeedSection({ onOpenVideo }) {
  const [platformFilter, setPlatformFilter] = useState('all');

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionCards(el, '.mpf-social-card', 0.06);
  }, [platformFilter]);

  const items =
    platformFilter === 'all'
      ? SOCIAL_FEEDS
      : SOCIAL_FEEDS.filter((item) => item.platform === platformFilter);

  return (
    <section ref={sectionRef} className="mpf-social" id="social-feed">
      <div className="mpf-container">
        <div className="mpf-social-top">
          <div>
            <Split
              as="h2"
              text="Social Feeds From MPF On Instagram"
              by="words"
              className="mpf-section-title"
            />
            <p className="mpf-section-subtitle">
              Daily property walkthroughs, architectural reels, and market updates from My Property Fact.
            </p>
          </div>

          <div className="mpf-social-links">
            <a
              href="https://www.instagram.com/mypropertyfact/"
              target="_blank"
              rel="noreferrer"
              className="mpf-social-handle-btn"
            >
              <img src={asset('2a8d5ffadfe8c98c.svg')} alt="" width={18} height={18} />
              <span>@mypropertyfact</span>
            </a>
            <a
              href="https://www.youtube.com/@mypropertyfact"
              target="_blank"
              rel="noreferrer"
              className="mpf-social-handle-btn"
            >
              <img src={asset('d13f653d8c9d2e68.svg')} alt="" width={18} height={18} />
              <span>@mypropertyfact</span>
            </a>
          </div>
        </div>

        <div className="mpf-social-filters" role="tablist" aria-label="Social Media Formats">
          {SOCIAL_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={platformFilter === tab.id}
              className={`mpf-pill-tab ${
                platformFilter === tab.id ? 'mpf-pill-tab--active' : ''
              }`}
              onClick={() => setPlatformFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mpf-social-grid">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              className="mpf-social-card"
              onClick={() =>
                onOpenVideo?.({
                  ...item,
                  kind: item.platform === 'instagram' ? 'Instagram Reel' : 'YouTube Short',
                })
              }
            >
              <img src={item.image} alt={item.title} className="mpf-social-thumb" />
              <div className="mpf-social-scrim" aria-hidden="true" />

              <div className="mpf-social-top-badges">
                <span
                  className={`mpf-social-badge ${
                    item.platform === 'instagram'
                      ? 'mpf-social-badge--ig'
                      : 'mpf-social-badge--yt'
                  }`}
                >
                  <img
                    src={asset(
                      item.platform === 'instagram'
                        ? 'dfcb3ebddfc4fa74.svg'
                        : 'c102aaf10678b359.svg'
                    )}
                    alt=""
                    width={12}
                    height={12}
                  />
                  <span>{item.badge}</span>
                </span>

                <span className="mpf-social-duration">{item.duration}</span>
              </div>

              <span className="mpf-play-orb" aria-hidden="true">
                <img src={asset('7c14038694649835.svg')} alt="" width={14} height={14} />
              </span>

              <div className="mpf-social-footer">
                <h3 className="mpf-social-title">{item.title}</h3>
                <div className="mpf-social-meta">
                  <span>{item.handle}</span>
                  <span>{item.views}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
