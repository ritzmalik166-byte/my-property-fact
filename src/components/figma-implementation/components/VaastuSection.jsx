'use client';

import { useRef } from 'react';
import Split from './MpfSplit';
import MpfScrollNav from './MpfScrollNav';
import { VAASTU_VIDEOS } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateImageMaskReveal, animateSectionCards, animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function VaastuSection({ videos = VAASTU_VIDEOS, onOpenVideo }) {
  const scrollRef = useRef(null);
  const list = videos?.length ? videos : VAASTU_VIDEOS;

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionHeader(el);
    animateSectionCards(el, '.mpf-vaastu-card', 0.06);
    animateImageMaskReveal(el, '.mpf-vaastu-thumb', {
      direction: 'bottom',
      scale: 1.07,
      duration: 0.92,
      stagger: 0.045,
    });
  }, []);

  return (
    <section ref={sectionRef} className="mpf-vaastu" id="vaastu">
      <div className="mpf-container">
        <Split
          as="h2"
          text="Vaastu Insights For Your Property"
          by="words"
          className="mpf-section-title"
        />
        <div ref={scrollRef} className="mpf-vaastu-strip">
          {list.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className="mpf-vaastu-card"
              aria-label={`Play Vaastu insight: ${item.title}`}
              title={item.title}
              onClick={() =>
                onOpenVideo?.({
                  ...item,
                  kind: 'Vaastu Insights',
                  playlist: list.map((entry) => ({ ...entry, kind: 'Vaastu Insights' })),
                  playlistIndex: idx,
                })
              }
            >
              <img
                src={item.image}
                alt={item.alt || item.title}
                className="mpf-vaastu-thumb"
                onError={(e) => {
                  if (item.reelId && !e.currentTarget.dataset.igFallback) {
                    e.currentTarget.dataset.igFallback = '1';
                    e.currentTarget.src = `https://www.instagram.com/reel/${item.reelId}/media/?size=l`;
                  }
                }}
              />
              <span className="mpf-play-orb" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M6.5 4.2L16 10L6.5 15.8V4.2Z" fill="currentColor" />
                </svg>
              </span>
            </button>
          ))}
        </div>

        <MpfScrollNav contained scrollRef={scrollRef} step={310} label="Vaastu Insights" />
      </div>
    </section>
  );
}
