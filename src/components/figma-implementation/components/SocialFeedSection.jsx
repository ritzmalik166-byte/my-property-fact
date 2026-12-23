'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import Split from './MpfSplit';
import MpfScrollNav from './MpfScrollNav';
import { SOCIAL_FEEDS, asset } from '../data/mpfData';
import { normalizeMediaUrl } from '../data/mpfLiveAdapters';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';
import { gsap, prefersReducedMotion } from '../animations/mpfGsap';

const SOCIAL_TABS = [
  { id: 'all', label: 'All Feeds' },
  { id: 'instagram', label: 'Instagram Reels' },
  { id: 'youtube', label: 'YouTube Shorts' },
];

export default function SocialFeedSection({ feeds = SOCIAL_FEEDS, onOpenVideo }) {
  const [platformFilter, setPlatformFilter] = useState('all');
  const [videoDurations, setVideoDurations] = useState({});
  const scrollRef = useRef(null);
  const sourceList = feeds?.length ? feeds : SOCIAL_FEEDS;

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionHeader(el);
    animateSectionCards(el, '.mpf-social-card', 0.06);
  }, []);

  const isFirstFilterRenderRef = useRef(true);
  useEffect(() => {
    if (isFirstFilterRenderRef.current) {
      isFirstFilterRenderRef.current = false;
      return;
    }
    if (prefersReducedMotion() || !scrollRef.current) return;
    const cards = scrollRef.current.querySelectorAll('.mpf-social-card');
    if (!cards.length) return;
    gsap.killTweensOf(cards);
    gsap.fromTo(
      cards,
      { y: 26, opacity: 0, transition: 'none', willChange: 'transform, opacity' },
      {
        y: 0,
        opacity: 1,
        duration: 0.72,
        stagger: { amount: Math.min(0.2, cards.length * 0.04), from: 'start' },
        ease: 'power3.out',
        force3D: true,
        clearProps: 'transform,opacity,transition,willChange',
      }
    );
  }, [platformFilter]);

  const items =
    platformFilter === 'all'
      ? sourceList
      : sourceList.filter((item) => item.platform === platformFilter);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [platformFilter]);

  const handleVideoHoverStart = (e) => {
    const currentVid = e.currentTarget.querySelector('video.mpf-social-thumb');
    if (!currentVid) return;
    if (scrollRef.current) {
      scrollRef.current.querySelectorAll('video.mpf-social-thumb').forEach((v) => {
        if (v !== currentVid && !v.paused) v.pause();
      });
    }
    currentVid.preload = 'auto';
    if (currentVid.play) {
      currentVid.play().catch(() => {});
    }
  };

  const handleVideoHoverEnd = (e) => {
    const vid = e.currentTarget.querySelector('video.mpf-social-thumb');
    if (vid && vid.pause) {
      vid.pause();
    }
  };

  const handleVideoLoadedMetadata = (itemId, e) => {
    const secs = e.currentTarget?.duration;
    if (!Number.isFinite(secs) || secs <= 0) return;
    const total = Math.round(secs);
    const mins = Math.floor(total / 60);
    const rem = String(total % 60).padStart(2, '0');
    const formatted = `${mins}:${rem}`;
    setVideoDurations((prev) => (prev[itemId] === formatted ? prev : { ...prev, [itemId]: formatted }));
  };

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
              href="https://www.instagram.com/my.property.fact/"
              target="_blank"
              rel="noreferrer"
              className="mpf-social-handle-btn"
            >
              <span className="mpf-social-brand-box mpf-social-brand-box--ig" aria-hidden="true">
                <img src={asset('2a8d5ffadfe8c98c.svg')} alt="" width={14} height={14} />
              </span>
              <span>@mypropertyfact</span>
            </a>
            <a
              href="https://www.youtube.com/@my.propertyfact/"
              target="_blank"
              rel="noreferrer"
              className="mpf-social-handle-btn"
            >
              <span className="mpf-social-brand-box mpf-social-brand-box--yt" aria-hidden="true">
                <img src={asset('d13f653d8c9d2e68.svg')} alt="" width={14} height={14} />
              </span>
              <span>@mypropertyfact</span>
            </a>
          </div>
        </div>

        <div className="mpf-social-filters" role="tablist" aria-label="Social Media Formats">
          {SOCIAL_TABS.map((tab) => {
            const isActive = platformFilter === tab.id;
            const handleVideoLoadedMetadata = (itemId, e) => {
    const secs = e.currentTarget?.duration;
    if (!Number.isFinite(secs) || secs <= 0) return;
    const total = Math.round(secs);
    const mins = Math.floor(total / 60);
    const rem = String(total % 60).padStart(2, '0');
    const formatted = `${mins}:${rem}`;
    setVideoDurations((prev) => (prev[itemId] === formatted ? prev : { ...prev, [itemId]: formatted }));
  };

  return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`mpf-pill-tab ${isActive ? 'mpf-pill-tab--active' : ''}`}
                onClick={() => setPlatformFilter(tab.id)}
              >
                {isActive && (
                  <motion.span
                    layoutId="mpf-social-filter-bg"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 999,
                      background: '#12382c',
                      zIndex: 0,
                    }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span style={{ position: 'relative', zIndex: 1 }}>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div ref={scrollRef} className="mpf-social-grid mpf-social-grid--carousel">
          {items.map((item, idx) => {
            const displayDuration = videoDurations[item.id] || item.duration;
            return (
            <button
              key={item.id}
              type="button"
              className="mpf-social-card"
              onMouseEnter={handleVideoHoverStart}
              onMouseLeave={handleVideoHoverEnd}
              onClick={() =>
                onOpenVideo?.({
                  ...item,
                  duration: displayDuration,
                  kind: item.platform === 'instagram' ? 'Instagram Reel' : 'YouTube Short',
                  playlist: items.map((entry) => ({
                    ...entry,
                    duration: videoDurations[entry.id] || entry.duration,
                    kind: entry.platform === 'instagram' ? 'Instagram Reel' : 'YouTube Short',
                  })),
                  playlistIndex: idx,
                })
              }
            >
              {item.videoUrl ? (
                <video
                  src={`${normalizeMediaUrl(item.videoUrl)}#t=0.1`}
                  className="mpf-social-thumb"
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label={item.title}
                  onLoadedMetadata={(e) => handleVideoLoadedMetadata(item.id, e)}
                />
              ) : (
                <img
                  src={item.image}
                  alt={item.title}
                  className="mpf-social-thumb"
                  onError={(e) => {
                    if (item.fallbackImage && !e.currentTarget.dataset.fbUsed) {
                      e.currentTarget.dataset.fbUsed = '1';
                      e.currentTarget.src = item.fallbackImage;
                    }
                  }}
                />
              )}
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

                {displayDuration ? (
                  <span className="mpf-social-duration">{displayDuration}</span>
                ) : null}
              </div>

              <span className="mpf-play-orb" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M5.5 3.5L16.5 10L5.5 16.5V3.5Z" fill="currentColor" />
                </svg>
              </span>

              <div className="mpf-social-footer">
                <h3 className="mpf-social-title">{item.title}</h3>
                <div className="mpf-social-meta">
                  <span>{item.handle}</span>
                  <span>{item.views}</span>
                </div>
              </div>
            </button>
            );
          })}
        </div>
        <MpfScrollNav
          contained
          scrollRef={scrollRef}
          step={300}
          label="Social feeds"
          watchKey={`${platformFilter}-${items.length}`}
        />
      </div>
    </section>
  );
}
