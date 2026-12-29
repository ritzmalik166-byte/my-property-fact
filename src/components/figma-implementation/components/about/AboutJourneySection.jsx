'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ABOUT_JOURNEY_MILESTONES, aboutAsset } from '../../data/mpfAboutData';
import { gsap, isCompactViewport, prefersReducedMotion } from '../../animations/mpfGsap';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';

const AUTO_LOOP_MS = 3800;
const DIAL_SIZE = 184;
const DIAL_CENTER = DIAL_SIZE / 2;
const DIAL_RADIUS = 88;
const DIAL_CIRCUMFERENCE = 2 * Math.PI * DIAL_RADIUS;

function getProgressOffset(index, total) {
  const safeTotal = Math.max(1, total);
  const progress = Math.min(1, Math.max(0, (index + 1) / safeTotal));
  return DIAL_CIRCUMFERENCE * (1 - progress);
}

export default function AboutJourneySection() {
  const total = ABOUT_JOURNEY_MILESTONES.length;

  const [transition, setTransition] = useState({
    activeIndex: 0,
    prevIndex: null,
    direction: 1,
    seq: 0,
  });
  const [isPaused, setIsPaused] = useState(false);
  const [loopTick, setLoopTick] = useState(0);

  const isAnimatingRef = useRef(false);
  const timelineRef = useRef(null);
  const slideRefs = useRef([]);
  const dialArcRef = useRef(null);
  const dialEnterRef = useRef(null);
  const dialExitRef = useRef(null);
  const detailsEnterRef = useRef(null);
  const detailsExitRef = useRef(null);

  const { activeIndex, prevIndex, direction, seq } = transition;
  const active = ABOUT_JOURNEY_MILESTONES[activeIndex];
  const outgoing = prevIndex !== null ? ABOUT_JOURNEY_MILESTONES[prevIndex] : null;

  const modIndex = useCallback(
    (idx) => ((idx % total) + total) % total,
    [total]
  );

  const sectionRef = useScrollAnimation((el) => {
    const header = el.querySelector('.mpf-about-journey__header');
    const cols = el.querySelectorAll('.mpf-about-journey__col-anim');

    if (header) {
      gsap.fromTo(
        header.children,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: header,
            start: 'top 84%',
            once: true,
          },
        }
      );
    }

    if (cols.length) {
      gsap.fromTo(
        cols,
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el.querySelector('.mpf-about-journey__stage') || cols[0],
            start: 'top 82%',
            once: true,
          },
        }
      );
    }
  }, []);

  const triggerStep = useCallback(
    (targetIndex, explicitDirection = null, isUserAction = true) => {
      if (isAnimatingRef.current) return;

      const normalized = modIndex(targetIndex);
      if (normalized === activeIndex) return;

      const resolvedDirection =
        explicitDirection !== null
          ? explicitDirection
          : normalized > activeIndex
            ? 1
            : -1;

      isAnimatingRef.current = true;
      if (isUserAction) {
        setLoopTick((tick) => tick + 1);
      }

      setTransition((curr) => ({
        activeIndex: normalized,
        prevIndex: curr.activeIndex,
        direction: resolvedDirection,
        seq: curr.seq + 1,
      }));
    },
    [activeIndex, modIndex]
  );

  useEffect(() => {
    if (isPaused || prefersReducedMotion()) return undefined;

    const timer = window.setInterval(() => {
      if (isAnimatingRef.current) return;
      triggerStep((activeIndex + 1) % total, 1, false);
    }, AUTO_LOOP_MS);

    return () => window.clearInterval(timer);
  }, [activeIndex, isPaused, loopTick, total, triggerStep]);

  useLayoutEffect(() => {
    const slides = slideRefs.current;
    const arcEl = dialArcRef.current;

    if (seq === 0 || prevIndex === null) {
      slides.forEach((slideEl, idx) => {
        if (!slideEl) return;
        const isCurrent = idx === activeIndex;
        gsap.set(slideEl, {
          yPercent: isCurrent ? 0 : 112,
          opacity: isCurrent ? 1 : 0,
          zIndex: isCurrent ? 2 : 1,
        });
      });

      if (arcEl) {
        gsap.set(arcEl, {
          strokeDasharray: DIAL_CIRCUMFERENCE,
          strokeDashoffset: getProgressOffset(activeIndex, total),
        });
      }
      return undefined;
    }

    const incomingSlide = slides[activeIndex];
    const outgoingSlide = slides[prevIndex];
    const targetOffset = getProgressOffset(activeIndex, total);

    timelineRef.current?.kill();

    if (prefersReducedMotion()) {
      slides.forEach((slideEl, idx) => {
        if (!slideEl) return;
        const isCurrent = idx === activeIndex;
        gsap.set(slideEl, {
          yPercent: isCurrent ? 0 : 112,
          opacity: isCurrent ? 1 : 0,
          zIndex: isCurrent ? 2 : 1,
        });
      });
      if (arcEl) {
        gsap.set(arcEl, {
          strokeDasharray: DIAL_CIRCUMFERENCE,
          strokeDashoffset: targetOffset,
        });
      }

      const tlReduced = gsap.timeline({
        onComplete: () => {
          isAnimatingRef.current = false;
        },
      });
      timelineRef.current = tlReduced;

      if (detailsExitRef.current) {
        gsap.set(detailsExitRef.current, { opacity: 0, visibility: 'hidden' });
      }
      if (dialExitRef.current) {
        gsap.set(dialExitRef.current, { opacity: 0, visibility: 'hidden' });
      }
      if (detailsEnterRef.current) {
        tlReduced.fromTo(
          detailsEnterRef.current.querySelectorAll('.mpf-about-journey__details-item'),
          { opacity: 0 },
          { opacity: 1, duration: 0.2, ease: 'power1.out' },
          0
        );
      }
      if (dialEnterRef.current) {
        tlReduced.fromTo(
          dialEnterRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.2, ease: 'power1.out' },
          0
        );
      }
      return undefined;
    }

    const compact = isCompactViewport();
    const exitDistance = compact ? 18 : 26;
    const enterDistance = compact ? 22 : 30;
    const dialShift = compact ? 12 : 16;

    // Hide any idle slides cleanly while keeping outgoing/incoming layered
    slides.forEach((slideEl, idx) => {
      if (!slideEl || idx === activeIndex || idx === prevIndex) return;
      gsap.set(slideEl, { yPercent: 112, opacity: 0, zIndex: 1 });
    });

    const tl = gsap.timeline({
      onComplete: () => {
        if (outgoingSlide) {
          gsap.set(outgoingSlide, { yPercent: 112, opacity: 0, zIndex: 1 });
        }
        if (incomingSlide) {
          gsap.set(incomingSlide, { yPercent: 0, opacity: 1, zIndex: 2 });
        }
        if (detailsExitRef.current) {
          gsap.set(detailsExitRef.current, { opacity: 0, visibility: 'hidden' });
        }
        if (dialExitRef.current) {
          gsap.set(dialExitRef.current, { opacity: 0, visibility: 'hidden' });
        }
        if (arcEl) {
          gsap.set(arcEl, { strokeDashoffset: targetOffset });
        }
        isAnimatingRef.current = false;
      },
    });
    timelineRef.current = tl;

    // 1. Whole card div vertical swipe + fade (540ms, crisp and smooth)
    if (outgoingSlide) {
      gsap.set(outgoingSlide, { yPercent: 0, opacity: 1, zIndex: 2 });
      tl.to(
        outgoingSlide,
        {
          yPercent: direction > 0 ? -112 : 112,
          opacity: 0,
          duration: 0.54,
          ease: 'power3.inOut',
        },
        0
      );
    }

    if (incomingSlide) {
      gsap.set(incomingSlide, {
        yPercent: direction > 0 ? 112 : -112,
        opacity: 0,
        zIndex: 3,
      });
      tl.to(
        incomingSlide,
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.54,
          ease: 'power3.inOut',
        },
        0
      );
    }

    // 3. Synchronized text exit (260ms) + staggered text entrance (400ms)
    if (detailsExitRef.current) {
      const exitEls = detailsExitRef.current.querySelectorAll(
        '.mpf-about-journey__details-item'
      );
      tl.fromTo(
        exitEls,
        { y: 0, opacity: 1 },
        {
          y: direction > 0 ? -exitDistance : exitDistance,
          opacity: 0,
          duration: 0.26,
          stagger: 0.03,
          ease: 'power2.in',
        },
        0
      );
    }

    if (detailsEnterRef.current) {
      const enterEls = detailsEnterRef.current.querySelectorAll(
        '.mpf-about-journey__details-item'
      );
      tl.fromTo(
        enterEls,
        { y: direction > 0 ? enterDistance : -enterDistance, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.045,
          ease: 'power3.out',
        },
        0.14
      );
    }

    if (dialExitRef.current) {
      tl.fromTo(
        dialExitRef.current,
        { y: 0, opacity: 1 },
        {
          y: direction > 0 ? -dialShift : dialShift,
          opacity: 0,
          duration: 0.24,
          ease: 'power2.in',
        },
        0
      );
    }

    if (dialEnterRef.current) {
      tl.fromTo(
        dialEnterRef.current,
        { y: direction > 0 ? dialShift : -dialShift, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.38,
          ease: 'power3.out',
        },
        0.14
      );
    }

    // 4. SVG circular progress stroke animation (620ms, clockwise)
    if (arcEl) {
      const isLoopForward = prevIndex === total - 1 && activeIndex === 0 && direction > 0;
      const isLoopBackward = prevIndex === 0 && activeIndex === total - 1 && direction < 0;

      if (isLoopForward) {
        // Final -> First: smoothly sweep clockwise off the ring, reset cleanly to 0, then draw step 1
        tl.to(
          arcEl,
          {
            strokeDashoffset: -DIAL_CIRCUMFERENCE,
            duration: 0.24,
            ease: 'power2.in',
          },
          0
        )
          .set(arcEl, { strokeDashoffset: DIAL_CIRCUMFERENCE })
          .to(arcEl, {
            strokeDashoffset: targetOffset,
            duration: 0.38,
            ease: 'power3.out',
          });
      } else if (isLoopBackward) {
        // First -> Final: smoothly retract step 1 to 0, then fill clockwise to 100%
        tl.to(
          arcEl,
          {
            strokeDashoffset: DIAL_CIRCUMFERENCE,
            duration: 0.22,
            ease: 'power2.in',
          },
          0
        ).to(arcEl, {
          strokeDashoffset: targetOffset,
          duration: 0.4,
          ease: 'power3.out',
        });
      } else {
        tl.to(
          arcEl,
          {
            strokeDashoffset: targetOffset,
            duration: 0.56,
            ease: 'power3.inOut',
          },
          0
        );
      }
    }

    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seq]);

  useEffect(() => {
    const slides = slideRefs.current;
    const arcEl = dialArcRef.current;
    return () => {
      timelineRef.current?.kill();
      slides.forEach((el) => el && gsap.killTweensOf(el));
      if (arcEl) gsap.killTweensOf(arcEl);
      isAnimatingRef.current = false;
    };
  }, []);

  const handlePrev = () => {
    const prevIdx = activeIndex === 0 ? total - 1 : activeIndex - 1;
    triggerStep(prevIdx, -1, true);
  };

  const handleNext = () => {
    const nextIdx = (activeIndex + 1) % total;
    triggerStep(nextIdx, 1, true);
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
        onClick={() => triggerStep(idx, null, true)}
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
              <svg
                className="mpf-about-journey__dial-progress-svg"
                viewBox={`0 0 ${DIAL_SIZE} ${DIAL_SIZE}`}
                aria-hidden="true"
              >
                <circle
                  className="mpf-about-journey__dial-track"
                  cx={DIAL_CENTER}
                  cy={DIAL_CENTER}
                  r={DIAL_RADIUS}
                />
                <circle
                  ref={dialArcRef}
                  className="mpf-about-journey__dial-arc"
                  cx={DIAL_CENTER}
                  cy={DIAL_CENTER}
                  r={DIAL_RADIUS}
                />
              </svg>
              <div className="mpf-about-journey__dial-ring" aria-hidden="true" />

              <div className="mpf-about-journey__dial-stage">
                {outgoing && (
                  <div
                    key={`dial-exit-${seq}`}
                    ref={dialExitRef}
                    className="mpf-about-journey__dial-pane mpf-about-journey__dial-pane--exit"
                    aria-hidden="true"
                  >
                    <div className="mpf-about-journey__dial-count">
                      {outgoing.step}/{total}
                    </div>
                    <div className="mpf-about-journey__dial-year">
                      YEAR {outgoing.year}
                    </div>
                  </div>
                )}

                <div
                  key={`dial-enter-${seq}`}
                  ref={dialEnterRef}
                  className="mpf-about-journey__dial-pane"
                >
                  <div className="mpf-about-journey__dial-count">
                    {active.step}/{total}
                  </div>
                  <div className="mpf-about-journey__dial-year">
                    YEAR {active.year}
                  </div>
                </div>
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
              {ABOUT_JOURNEY_MILESTONES.map((milestone, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <div
                    key={milestone.step}
                    ref={(node) => {
                      slideRefs.current[idx] = node;
                    }}
                    className={`mpf-about-journey__slide ${
                      isCurrent ? 'mpf-about-journey__slide--active' : ''
                    }`}
                    aria-hidden={!isCurrent}
                  >
                    <Image
                      src={milestone.image}
                      alt={isCurrent ? `${milestone.year} — ${milestone.title}` : ''}
                      width={502}
                      height={340}
                      sizes="(max-width: 640px) 100vw, 502px"
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      quality={75}
                      className="mpf-about-journey__slide-img"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mpf-about-journey__details-col mpf-about-journey__col-anim">
            <div className="mpf-about-journey__details-stage">
              {outgoing && (
                <div
                  key={`details-exit-${seq}`}
                  ref={detailsExitRef}
                  className="mpf-about-journey__details-pane mpf-about-journey__details-pane--exit"
                  aria-hidden="true"
                >
                  <div className="mpf-about-journey__reveal-clip">
                    <div className="mpf-about-journey__details-item mpf-about-journey__year-big">
                      {outgoing.year}
                    </div>
                  </div>
                  <div className="mpf-about-journey__reveal-clip">
                    <div className="mpf-about-journey__details-item mpf-about-journey__milestone-title">
                      {outgoing.title}
                    </div>
                  </div>
                  <div className="mpf-about-journey__reveal-clip">
                    <p className="mpf-about-journey__details-item mpf-about-journey__milestone-desc">
                      {outgoing.description}
                    </p>
                  </div>
                </div>
              )}

              <div
                key={`details-enter-${seq}`}
                ref={detailsEnterRef}
                className="mpf-about-journey__details-pane"
              >
                <div className="mpf-about-journey__reveal-clip">
                  <div className="mpf-about-journey__details-item mpf-about-journey__year-big">
                    {active.year}
                  </div>
                </div>
                <div className="mpf-about-journey__reveal-clip">
                  <h3 className="mpf-about-journey__details-item mpf-about-journey__milestone-title">
                    {active.title}
                  </h3>
                </div>
                <div className="mpf-about-journey__reveal-clip">
                  <p className="mpf-about-journey__details-item mpf-about-journey__milestone-desc">
                    {active.description}
                  </p>
                </div>
              </div>
            </div>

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
