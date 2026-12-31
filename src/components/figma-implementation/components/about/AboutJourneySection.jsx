'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { getSafeOptimizedImageProps } from '@/lib/optimizedImage';
import { ABOUT_JOURNEY_MILESTONES, aboutAsset } from '../../data/mpfAboutData';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../../animations/scrollAnimations';

const AUTO_LOOP_MS = 3800;

export default function AboutJourneySection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [loopTick, setLoopTick] = useState(0);

  const total = ABOUT_JOURNEY_MILESTONES.length;
  const active = ABOUT_JOURNEY_MILESTONES[activeIndex];

  const sectionRef = useScrollAnimation((el) => {
    animateSectionHeader(el, '.mpf-about-journey-anim');
    animateSectionCards(el, '.mpf-about-journey__col-anim', 0.1);
  }, []);

  useEffect(() => {
    if (isPaused) return undefined;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTO_LOOP_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, loopTick, total]);

  const selectIndex = (nextIndex) => {
    setActiveIndex(nextIndex);
    setLoopTick((t) => t + 1);
  };

  const handlePrev = () => {
    selectIndex(activeIndex === 0 ? total - 1 : activeIndex - 1);
  };

  const handleNext = () => {
    selectIndex((activeIndex + 1) % total);
  };

  const firstRow = ABOUT_JOURNEY_MILESTONES.slice(0, 6);
  const secondRow = ABOUT_JOURNEY_MILESTONES.slice(6, 11);

  const renderStepButton = (item, idx) => {
    const isActive = idx === activeIndex;
    const isUpcoming = idx > activeIndex;
    const cls = `mpf-about-journey__step-btn ${
      isActive ? 'mpf-about-journey__step-btn--active' : ''
    } ${isUpcoming ? 'mpf-about-journey__step-btn--upcoming' : ''}`;

    return (
      <button
        key={item.step}
        type="button"
        className={cls}
        aria-label={`View milestone ${item.step}: ${item.year}`}
        aria-current={isActive ? 'step' : undefined}
        onClick={() => selectIndex(idx)}
      >
        {item.step}
      </button>
    );
  };

  return (
    <section ref={sectionRef} className="mpf-about-journey">
      <div className="mpf-about-inner">
        <div className="mpf-about-journey__header mpf-about-journey-anim">
          <h2 className="mpf-about-journey__title">Our Journey Through the Years</h2>
          <p className="mpf-about-journey__subtitle">
            Discover how My Property Fact evolved into India&apos;s buyer-first real estate
            intelligence platform.
          </p>
        </div>

        <div
          className="mpf-about-journey__stage"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={() => setIsPaused(false)}
        >
          <div className="mpf-about-journey__dial-col mpf-about-journey__col-anim">
            <div className="mpf-about-journey__dial">
              <div className="mpf-about-journey__dial-ring" aria-hidden="true" />
              <div className="mpf-about-journey__reveal-clip">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`count-${active.step}`}
                    className="mpf-about-journey__dial-count"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -16, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {active.step}/{total}
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="mpf-about-journey__reveal-clip">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`dial-year-${active.year}`}
                    className="mpf-about-journey__dial-year"
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -10, opacity: 0 }}
                    transition={{ duration: 0.28, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                  >
                    YEAR {active.year}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div className="mpf-about-journey__steps" role="tablist" aria-label="Journey Milestones">
              <div className="mpf-about-journey__steps-row">
                {firstRow.map((item, idx) => renderStepButton(item, idx))}
              </div>
              <div className="mpf-about-journey__steps-row">
                {secondRow.map((item, idx) => renderStepButton(item, idx + 6))}
              </div>
            </div>
          </div>

          <div className="mpf-about-journey__photo-col mpf-about-journey__col-anim">
            <div className="mpf-about-journey__photo-card">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div
                  key={active.step}
                  className="mpf-about-journey__photo-motion"
                  initial={{ y: '100%', opacity: 0.35, scale: 0.96 }}
                  animate={{ y: '0%', opacity: 1, scale: 1 }}
                  exit={{ y: '-24%', opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                >
                  <img
                    {...getSafeOptimizedImageProps({
                      src: active.image,
                      alt: `${active.year} — ${active.title}`,
                      width: 640,
                      height: 434,
                      sizes: '(max-width: 960px) 100vw, 502px',
                      quality: 75,
                    })}
                    width={502}
                    height={340}
                    loading="lazy"
                    decoding="async"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="mpf-about-journey__details-col mpf-about-journey__col-anim">
            <AnimatePresence mode="wait">
              <div key={active.step}>
                <div className="mpf-about-journey__reveal-clip">
                  <motion.div
                    className="mpf-about-journey__year-big"
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    exit={{ y: '-55%', opacity: 0 }}
                    transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {active.year}
                  </motion.div>
                </div>

                <div className="mpf-about-journey__reveal-clip">
                  <motion.h3
                    className="mpf-about-journey__milestone-title"
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    exit={{ y: '-40%', opacity: 0 }}
                    transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {active.title}
                  </motion.h3>
                </div>

                <div className="mpf-about-journey__reveal-clip">
                  <motion.p
                    className="mpf-about-journey__milestone-desc"
                    initial={{ y: 26, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -16, opacity: 0 }}
                    transition={{ duration: 0.42, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {active.description}
                  </motion.p>
                </div>
              </div>
            </AnimatePresence>

            <div className="mpf-about-journey__nav">
              <button
                type="button"
                className="mpf-about-journey__nav-btn mpf-about-journey__nav-btn--prev"
                onClick={handlePrev}
              >
                <img
                  src={aboutAsset('journey-arrow-prev.svg')}
                  alt=""
                  width={16}
                  height={16}
                  aria-hidden="true"
                  style={{ transform: 'rotate(180deg) scaleY(-1)' }}
                />
                <span>Previous Milestone</span>
              </button>

              <button
                type="button"
                className="mpf-about-journey__nav-btn mpf-about-journey__nav-btn--next"
                onClick={handleNext}
              >
                <span>NEXT MILESTONE</span>
                <img
                  src={aboutAsset('journey-arrow-next.svg')}
                  alt=""
                  width={16}
                  height={16}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
