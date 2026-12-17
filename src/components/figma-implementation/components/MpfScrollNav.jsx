'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';

/**
 * Right-aligned Prev / Next arrow controls placed directly below
 * full-bleed horizontal scroll strips (scrollbars stay hidden).
 */
export default function MpfScrollNav({
  scrollRef,
  step = 360,
  label = 'Carousel',
  mobileOnly = false,
  contained = false,
  watchKey = null,
}) {
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const syncBounds = useCallback(() => {
    const el = scrollRef?.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanPrev(el.scrollLeft > 4);
    setCanNext(maxScroll > 4 && el.scrollLeft < maxScroll - 4);
  }, [scrollRef]);

  useEffect(() => {
    const el = scrollRef?.current;
    if (!el) return undefined;
    syncBounds();
    el.addEventListener('scroll', syncBounds, { passive: true });
    window.addEventListener('resize', syncBounds);
    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(syncBounds);
      ro.observe(el);
    }
    return () => {
      el.removeEventListener('scroll', syncBounds);
      window.removeEventListener('resize', syncBounds);
      if (ro) ro.disconnect();
    };
  }, [scrollRef, syncBounds, watchKey]);

  const handleScroll = (direction) => {
    const el = scrollRef?.current;
    if (!el) return;
    const firstCard = el.firstElementChild;
    let scrollStep = step;
    if (firstCard) {
      const styles = window.getComputedStyle(el);
      const gap = parseFloat(styles.columnGap || styles.gap || '0') || 0;
      const cardWidth = firstCard.getBoundingClientRect().width;
      if (cardWidth > 0) {
        scrollStep = cardWidth + gap;
      }
    }
    el.scrollBy({ left: direction * scrollStep, behavior: 'smooth' });
  };

  const navControls = (
    <div
      className={`mpf-scroll-nav${
        contained && mobileOnly ? ' mpf-scroll-nav-wrap--mobile-only' : ''
      }`}
      role="group"
      aria-label={`${label} navigation`}
    >
      <motion.button
        type="button"
        className="mpf-scroll-nav-btn"
        aria-label={`Scroll ${label} left`}
        disabled={!canPrev}
        whileHover={canPrev ? { scale: 1.06 } : undefined}
        whileTap={canPrev ? { scale: 0.94 } : undefined}
        onClick={() => handleScroll(-1)}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M10 12.5L5.5 8L10 3.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.button>

      <motion.button
        type="button"
        className="mpf-scroll-nav-btn"
        aria-label={`Scroll ${label} right`}
        disabled={!canNext}
        whileHover={canNext ? { scale: 1.06 } : undefined}
        whileTap={canNext ? { scale: 0.94 } : undefined}
        onClick={() => handleScroll(1)}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M6 3.5L10.5 8L6 12.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.button>
    </div>
  );

  if (contained) {
    return navControls;
  }

  return (
    <div className={`mpf-container${mobileOnly ? ' mpf-scroll-nav-wrap--mobile-only' : ''}`}>
      {navControls}
    </div>
  );
}
