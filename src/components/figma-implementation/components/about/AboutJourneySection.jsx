'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ABOUT_JOURNEY_MILESTONES, aboutAsset } from '../../data/mpfAboutData';
import { gsap, prefersReducedMotion } from '../../animations/mpfGsap';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';

const AUTO_LOOP_MS = 3800;

const STACK_SLOTS = [
  { x: 0, y: 0, rotation: -3.18, scale: 1, opacity: 1, zIndex: 40 },
  { x: -7, y: 7, rotation: -6.2, scale: 0.98, opacity: 0.95, zIndex: 30 },
  { x: 8, y: 9, rotation: 2.2, scale: 0.96, opacity: 0.88, zIndex: 20 },
  { x: -3, y: 12, rotation: -1.4, scale: 0.94, opacity: 0.78, zIndex: 10 },
];

export default function AboutJourneySection() {
  const [transitionState, setTransitionState] = useState({
    currentIndex: 0,
    prevIndex: null,
    direction: 1,
    revision: 0,
    exitingItems: [],
  });
  const [isPaused, setIsPaused] = useState(false);
  const [loopTick, setLoopTick] = useState(0);

  const currentIndexRef = useRef(0);
  const photoCardRef = useRef(null);
  const stackCardRefs = useRef(new Map());
  const exitCardRefs = useRef(new Map());
  const prevMountedStepsRef = useRef(new Set());
  const dialCopyRef = useRef(null);
  const detailsCopyRef = useRef(null);
  const stackTlRef = useRef(null);

  const total = ABOUT_JOURNEY_MILESTONES.length;
  const modIndex = (idx) => ((idx % total) + total) % total;

  const {
    currentIndex: activeIndex,
    direction,
    revision,
    exitingItems,
  } = transitionState;
  const active = ABOUT_JOURNEY_MILESTONES[activeIndex];

  const pileIndices = [0, 1, 2, 3].map((depth) => modIndex(activeIndex - depth));
  const pileIndexSet = new Set(pileIndices);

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

  const removeExitItem = (exitId) => {
    setTransitionState((state) => {
      if (!state.exitingItems.some((item) => item.id === exitId)) return state;
      return {
        ...state,
        exitingItems: state.exitingItems.filter((item) => item.id !== exitId),
      };
    });
  };

  const goToIndex = (nextIndex, explicitDirection = null) => {
    const normalized = modIndex(nextIndex);
    const prev = currentIndexRef.current;
    if (normalized === prev) return;

    const resolvedDirection =
      explicitDirection !== null ? explicitDirection : normalized > prev ? 1 : -1;
    currentIndexRef.current = normalized;

    const nextPile = new Set([0, 1, 2, 3].map((d) => modIndex(normalized - d)));

    setTransitionState((state) => {
      const nextRev = state.revision + 1;
      const keptExits = state.exitingItems
        .filter((item) => item.index !== normalized && !(resolvedDirection === 1 && nextPile.has(item.index)))
        .slice(-2);

      if (resolvedDirection === -1) {
        keptExits.push({ index: state.currentIndex, id: nextRev, mode: 'lift' });
      } else if (!nextPile.has(state.currentIndex)) {
        keptExits.push({ index: state.currentIndex, id: nextRev, mode: 'under' });
      }

      return {
        currentIndex: normalized,
        prevIndex: state.currentIndex,
        direction: resolvedDirection,
        revision: nextRev,
        exitingItems: keptExits,
      };
    });
  };

  useEffect(() => {
    if (isPaused) return undefined;
    if (prefersReducedMotion()) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      goToIndex((currentIndexRef.current + 1) % total, 1);
    }, AUTO_LOOP_MS);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaused, loopTick, total]);

  useLayoutEffect(() => {
    const activeStepsNow = new Set(
      pileIndices.map((idx) => ABOUT_JOURNEY_MILESTONES[idx].step)
    );

    if (revision === 0) {
      pileIndices.forEach((idx, depth) => {
        const milestone = ABOUT_JOURNEY_MILESTONES[idx];
        const cardEl = stackCardRefs.current.get(milestone.step);
        if (cardEl) {
          gsap.set(cardEl, STACK_SLOTS[depth]);
        }
      });
      prevMountedStepsRef.current = activeStepsNow;
      return undefined;
    }

    if (prefersReducedMotion()) {
      pileIndices.forEach((idx, depth) => {
        const milestone = ABOUT_JOURNEY_MILESTONES[idx];
        const cardEl = stackCardRefs.current.get(milestone.step);
        if (cardEl) {
          gsap.set(cardEl, STACK_SLOTS[depth]);
        }
      });
      setTransitionState((prev) =>
        prev.exitingItems.length ? { ...prev, exitingItems: [] } : prev
      );
      prevMountedStepsRef.current = activeStepsNow;
      return undefined;
    }

    stackTlRef.current?.kill();

    const tl = gsap.timeline();
    stackTlRef.current = tl;

    const topMilestone = ABOUT_JOURNEY_MILESTONES[pileIndices[0]];
    const topEl = stackCardRefs.current.get(topMilestone.step);
    const wasTopAlreadyInStack = prevMountedStepsRef.current.has(topMilestone.step);

    if (direction > 0) {
      // Next year: current stack shifts deeper slightly first, then new photo lands onto the pile from above
      pileIndices.slice(1).forEach((idx, offset) => {
        const depth = offset + 1;
        const milestone = ABOUT_JOURNEY_MILESTONES[idx];
        const cardEl = stackCardRefs.current.get(milestone.step);
        const slot = STACK_SLOTS[depth];
        if (!cardEl) return;

        gsap.set(cardEl, { zIndex: slot.zIndex });
        tl.to(
          cardEl,
          {
            x: slot.x,
            y: slot.y,
            rotation: slot.rotation,
            scale: slot.scale,
            opacity: slot.opacity,
            duration: 0.56,
            ease: 'power3.out',
          },
          depth === 1 ? 0.04 : 0
        );
      });

      if (topEl) {
        gsap.set(topEl, { zIndex: 50 });
        tl.fromTo(
          topEl,
          {
            x: 16,
            y: -92,
            rotation: 3.1,
            scale: 1.05,
            opacity: 0,
          },
          {
            x: STACK_SLOTS[0].x,
            y: STACK_SLOTS[0].y,
            rotation: STACK_SLOTS[0].rotation,
            scale: STACK_SLOTS[0].scale,
            opacity: STACK_SLOTS[0].opacity,
            duration: 0.66,
            ease: 'power3.out',
            onComplete: () => gsap.set(topEl, { zIndex: STACK_SLOTS[0].zIndex }),
          },
          0.06
        );
      }
    } else {
      // Previous year: underlying photo rises smoothly to top prominence while top photo lifts off the stack
      pileIndices.slice(1).forEach((idx, offset) => {
        const depth = offset + 1;
        const milestone = ABOUT_JOURNEY_MILESTONES[idx];
        const cardEl = stackCardRefs.current.get(milestone.step);
        const slot = STACK_SLOTS[depth];
        if (!cardEl) return;

        gsap.set(cardEl, { zIndex: slot.zIndex });
        if (!prevMountedStepsRef.current.has(milestone.step)) {
          gsap.set(cardEl, { ...slot, opacity: 0 });
        }
        tl.to(
          cardEl,
          {
            x: slot.x,
            y: slot.y,
            rotation: slot.rotation,
            scale: slot.scale,
            opacity: slot.opacity,
            duration: 0.56,
            ease: 'power3.out',
          },
          0.04
        );
      });

      if (topEl) {
        gsap.set(topEl, { zIndex: STACK_SLOTS[0].zIndex });
        if (!wasTopAlreadyInStack) {
          gsap.set(topEl, STACK_SLOTS[1]);
        }
        tl.to(
          topEl,
          {
            x: STACK_SLOTS[0].x,
            y: STACK_SLOTS[0].y,
            rotation: STACK_SLOTS[0].rotation,
            scale: STACK_SLOTS[0].scale,
            opacity: STACK_SLOTS[0].opacity,
            duration: 0.58,
            ease: 'power3.out',
          },
          0.05
        );
      }
    }

    exitingItems.forEach((exitItem) => {
      if (exitItem.id !== revision) return;
      const exitEl = exitCardRefs.current.get(exitItem.id);
      if (!exitEl) return;

      if (exitItem.mode === 'lift') {
        gsap.set(exitEl, { zIndex: 55 + (exitItem.id % 5) });
        gsap.fromTo(
          exitEl,
          {
            x: STACK_SLOTS[0].x,
            y: STACK_SLOTS[0].y,
            rotation: STACK_SLOTS[0].rotation,
            scale: STACK_SLOTS[0].scale,
            opacity: 1,
          },
          {
            x: 20,
            y: -102,
            rotation: 3.4,
            scale: 1.05,
            opacity: 0,
            duration: 0.56,
            ease: 'power3.inOut',
            onComplete: () => removeExitItem(exitItem.id),
          }
        );
      } else {
        gsap.set(exitEl, { zIndex: 35 });
        gsap.fromTo(
          exitEl,
          {
            x: STACK_SLOTS[0].x,
            y: STACK_SLOTS[0].y,
            rotation: STACK_SLOTS[0].rotation,
            scale: STACK_SLOTS[0].scale,
            opacity: 1,
          },
          {
            x: STACK_SLOTS[1].x,
            y: STACK_SLOTS[1].y + 4,
            rotation: STACK_SLOTS[1].rotation,
            scale: STACK_SLOTS[1].scale,
            opacity: 0,
            duration: 0.52,
            ease: 'power3.out',
            onComplete: () => removeExitItem(exitItem.id),
          }
        );
      }
    });

    const dialEl = dialCopyRef.current;
    const detailsEl = detailsCopyRef.current;

    if (dialEl) {
      tl.fromTo(
        dialEl.children,
        { y: direction > 0 ? -14 : 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.36,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.05
      );
    }

    if (detailsEl) {
      tl.fromTo(
        detailsEl.children,
        { y: direction > 0 ? -24 : 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.05
      );
    }

    prevMountedStepsRef.current = activeStepsNow;

    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revision]);

  useEffect(() => {
    const cardsMap = stackCardRefs.current;
    const exitsMap = exitCardRefs.current;
    return () => {
      stackTlRef.current?.kill();
      cardsMap.forEach((el) => gsap.killTweensOf(el));
      exitsMap.forEach((el) => gsap.killTweensOf(el));
    };
  }, []);

  const selectIndex = (nextIndex) => {
    goToIndex(nextIndex);
    setLoopTick((t) => t + 1);
  };

  const handlePrev = () => {
    const prevIdx = currentIndexRef.current === 0 ? total - 1 : currentIndexRef.current - 1;
    goToIndex(prevIdx, -1);
    setLoopTick((t) => t + 1);
  };

  const handleNext = () => {
    const nextIdx = (currentIndexRef.current + 1) % total;
    goToIndex(nextIdx, 1);
    setLoopTick((t) => t + 1);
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
            <div className="mpf-about-journey__dial" ref={dialCopyRef}>
              <div className="mpf-about-journey__dial-ring" aria-hidden="true" />
              <div className="mpf-about-journey__reveal-clip">
                <div className="mpf-about-journey__dial-count">
                  {active.step}/{total}
                </div>
              </div>
              <div className="mpf-about-journey__reveal-clip">
                <div className="mpf-about-journey__dial-year">YEAR {active.year}</div>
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
            <div className="mpf-about-journey__photo-card" ref={photoCardRef}>
              {pileIndices
                .slice()
                .reverse()
                .map((idx, revPos) => {
                  const depth = pileIndices.length - 1 - revPos;
                  const milestone = ABOUT_JOURNEY_MILESTONES[idx];
                  const isTop = depth === 0;
                  return (
                    <div
                      key={milestone.step}
                      ref={(node) => {
                        if (node) stackCardRefs.current.set(milestone.step, node);
                        else stackCardRefs.current.delete(milestone.step);
                      }}
                      className={`mpf-about-journey__stack-photo mpf-about-journey__stack-photo--depth-${depth}`}
                      aria-hidden={!isTop}
                    >
                      <img
                        src={milestone.image}
                        alt={isTop ? `${milestone.year} — ${milestone.title}` : ''}
                        width={502}
                        height={340}
                      />
                    </div>
                  );
                })}

              {exitingItems
                .filter((item) => !pileIndexSet.has(item.index))
                .map((exitItem) => {
                  const milestone = ABOUT_JOURNEY_MILESTONES[exitItem.index];
                  return (
                    <div
                      key={`exit-${exitItem.id}-${milestone.step}`}
                      ref={(node) => {
                        if (node) exitCardRefs.current.set(exitItem.id, node);
                        else exitCardRefs.current.delete(exitItem.id);
                      }}
                      className="mpf-about-journey__stack-photo mpf-about-journey__stack-photo--exiting"
                      aria-hidden="true"
                    >
                      <img
                        src={milestone.image}
                        alt=""
                        width={502}
                        height={340}
                      />
                    </div>
                  );
                })}
            </div>
          </div>

          <div className="mpf-about-journey__details-col mpf-about-journey__col-anim">
            <div ref={detailsCopyRef}>
              <div className="mpf-about-journey__reveal-clip">
                <div className="mpf-about-journey__year-big">{active.year}</div>
              </div>

              <div className="mpf-about-journey__reveal-clip">
                <h3 className="mpf-about-journey__milestone-title">{active.title}</h3>
              </div>

              <div className="mpf-about-journey__reveal-clip">
                <p className="mpf-about-journey__milestone-desc">{active.description}</p>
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
