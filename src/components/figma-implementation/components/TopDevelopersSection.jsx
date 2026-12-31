'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Split from './MpfSplit';
import { DEVELOPER_HEXES } from '../data/mpfData';
import { gsap, ScrollTrigger, prefersReducedMotion, useGSAP } from '../animations/mpfGsap';
import { animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

function HexWing({ items, side, onHoverStart, onHoverEnd }) {
  const rows = [0, 1, 2].map((r) =>
    items
      .filter((x) => x.row === r)
      .sort((a, b) => a.col - b.col)
  );

  return (
    <div
      className={`mpf-hex-wing mpf-hex-wing--${side}`}
      aria-label={side === 'left' ? 'Featured developer partners' : 'Additional developer partners'}
    >
      {rows.map((rowItems, rIdx) => (
        <div
          key={`${side}-row-${rIdx}`}
          className={`mpf-hex-row ${rIdx === 1 ? `mpf-hex-row--stagger-${side}` : ''}`}
        >
          {rowItems.map((item, cIdx) => {
            const isPlainLogo = /\.(jpe?g|webp|svg)$/i.test(item.image || '');
            const floatDur = `${(4.8 + ((rIdx * 3 + cIdx) % 5) * 0.45).toFixed(2)}s`;
            const floatDelay = `${(((rIdx * 2 + cIdx) % 6) * -0.55).toFixed(2)}s`;
            const inner = (
              <span
                className="mpf-hex-float"
                style={{ '--mpf-float-dur': floatDur, '--mpf-float-delay': floatDelay }}
              >
                <span className={`mpf-hex-card ${isPlainLogo ? 'mpf-hex-card--plain-logo' : ''}`}>
                  <svg className="mpf-hex-bg-svg" viewBox="0 0 106 122" aria-hidden="true">
                    <path
                      d="M48.5 3.6 Q53 1 57.5 3.6 L100 28.2 Q104.5 30.8 104.5 36 V86 Q104.5 91.2 100 93.8 L57.5 118.4 Q53 121 48.5 118.4 L6 93.8 Q1.5 91.2 1.5 86 V36 Q1.5 30.8 6 28.2 Z"
                      fill="var(--mpf-white)"
                    />
                  </svg>
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={106}
                    height={122}
                    sizes="106px"
                    loading="lazy"
                    quality={75}
                    className={isPlainLogo ? 'mpf-hex-logo-img' : undefined}
                  />
                </span>
              </span>
            );

            const handleEnter = (e) => onHoverStart(e.currentTarget);
            const handleLeave = (e) => onHoverEnd(e.currentTarget);

            return item.href ? (
              <Link
                key={`${side}-${item.name}-${item.row}-${item.col}`}
                href={item.href}
                className="mpf-hex-item"
                title={item.name}
                data-wing={side}
                onMouseEnter={handleEnter}
                onMouseLeave={handleLeave}
                onFocus={handleEnter}
                onBlur={handleLeave}
              >
                {inner}
              </Link>
            ) : (
              <div
                key={`${side}-${item.name}-${item.row}-${item.col}`}
                className="mpf-hex-item"
                title={item.name}
                data-wing={side}
                tabIndex={0}
                onMouseEnter={handleEnter}
                onMouseLeave={handleLeave}
                onFocus={handleEnter}
                onBlur={handleLeave}
              >
                {inner}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function TopDevelopersSection({ developerHexes = DEVELOPER_HEXES }) {
  const sectionRef = useRef(null);
  const hoveredSetRef = useRef(new Set());
  const phaseRef = useRef('hidden'); // 'revealing' | 'holding' | 'hiding' | 'hidden'
  const data = developerHexes || DEVELOPER_HEXES;

  const handleHoverStart = (el) => {
    if (!el || prefersReducedMotion()) return;
    hoveredSetRef.current.add(el);
    gsap.killTweensOf(el);
    gsap.to(el, {
      autoAlpha: 1,
      scale: 1.06,
      duration: 0.22,
      ease: 'power2.out',
      overwrite: 'auto',
      force3D: true,
    });
  };

  const handleHoverEnd = (el) => {
    if (!el || prefersReducedMotion()) return;
    hoveredSetRef.current.delete(el);
    gsap.killTweensOf(el);
    if (phaseRef.current === 'hiding' || phaseRef.current === 'hidden') {
      gsap.to(el, {
        autoAlpha: 0,
        scale: 0,
        duration: 0.34,
        ease: 'power3.in',
        overwrite: 'auto',
        force3D: true,
      });
    } else {
      gsap.to(el, {
        autoAlpha: 1,
        scale: 1,
        duration: 0.2,
        ease: 'power2.out',
        overwrite: 'auto',
        force3D: true,
      });
    }
  };

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return undefined;

      animateSplitHeading(section);
      animateSectionHeader(section);

      const hexItems = gsap.utils.toArray(section.querySelectorAll('.mpf-hex-item'));
      if (!hexItems.length) return undefined;

      if (prefersReducedMotion()) {
        gsap.set(hexItems, { autoAlpha: 1, scale: 1 });
        return undefined;
      }

      gsap.set(hexItems, {
        autoAlpha: 0,
        scale: 0,
        transformOrigin: '50% 50%',
        force3D: true,
      });

      let inView = false;
      let timer = null;

      const schedule = (delay, fn) => {
        if (timer) timer.kill();
        timer = gsap.delayedCall(delay, () => {
          timer = null;
          if (inView) fn();
        });
      };

      const runReveal = () => {
        phaseRef.current = 'revealing';
        const shuffled = gsap.utils.shuffle([...hexItems]);
        shuffled.forEach((el, idx) => {
          if (hoveredSetRef.current.has(el)) return;
          gsap.to(el, {
            autoAlpha: 1,
            scale: 1,
            duration: 0.42,
            delay: idx * 0.065,
            ease: 'back.out(1.35)',
            overwrite: 'auto',
            force3D: true,
          });
        });

        const revealTotal = (shuffled.length - 1) * 0.065 + 0.42;
        schedule(revealTotal, () => {
          phaseRef.current = 'holding';
          schedule(3, runHide);
        });
      };

      const runHide = () => {
        phaseRef.current = 'hiding';
        const shuffled = gsap.utils.shuffle([...hexItems]);
        shuffled.forEach((el, idx) => {
          if (hoveredSetRef.current.has(el)) return;
          gsap.to(el, {
            autoAlpha: 0,
            scale: 0,
            duration: 0.34,
            delay: idx * 0.05,
            ease: 'power3.in',
            overwrite: 'auto',
            force3D: true,
          });
        });

        const hideTotal = (shuffled.length - 1) * 0.05 + 0.34;
        schedule(hideTotal + 0.25, () => {
          phaseRef.current = 'hidden';
          runReveal();
        });
      };

      const pauseAll = () => {
        inView = false;
        if (timer) timer.pause();
        hexItems.forEach((el) => {
          if (!hoveredSetRef.current.has(el)) {
            gsap.getTweensOf(el).forEach((t) => t.pause());
          }
        });
      };

      const resumeAll = () => {
        inView = true;
        if (timer) {
          timer.resume();
          hexItems.forEach((el) => {
            if (!hoveredSetRef.current.has(el)) {
              gsap.getTweensOf(el).forEach((t) => t.resume());
            }
          });
        } else {
          runReveal();
        }
      };

      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top 82%',
        end: 'bottom 12%',
        onEnter: resumeAll,
        onEnterBack: resumeAll,
        onLeave: pauseAll,
        onLeaveBack: pauseAll,
      });

      return () => {
        st.kill();
        if (timer) timer.kill();
        gsap.killTweensOf(hexItems);
        hoveredSetRef.current.clear();
        gsap.set(hexItems, { clearProps: 'transform,opacity,visibility' });
      };
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="mpf-developers" id="top-developers">
      <div className="mpf-container">
        <div className="mpf-section-header mpf-section-header--center">
          <div>
            <p className="mpf-eyebrow">OUR TOP DEVELOPERS</p>
            <Split
              as="h2"
              text="Trusted By Leading Developers"
              by="words"
              className="mpf-section-title"
            />
          </div>
        </div>

        <div className="mpf-honeycomb-stage">
          <HexWing
            items={data.left}
            side="left"
            onHoverStart={handleHoverStart}
            onHoverEnd={handleHoverEnd}
          />

          {/* Central brand logo — permanently visible and static with orbital rings */}
          <div className="mpf-hex-center-wrap">
            <span className="mpf-hex-orbit mpf-hex-orbit--outer" aria-hidden="true" />
            <span className="mpf-hex-orbit mpf-hex-orbit--inner" aria-hidden="true" />
            <span className="mpf-hex-center-glow" aria-hidden="true" />
            <div className="mpf-hex-center">
              <img
                src={data.center.hexBg}
                alt=""
                aria-hidden="true"
                className="mpf-hex-center-bg"
              />
              <div className="mpf-hex-center-crest">
                <Image
                  src={data.center.logo}
                  alt={data.center.name}
                  width={96}
                  height={60}
                  sizes="96px"
                  loading="lazy"
                  quality={88}
                />
              </div>
            </div>
          </div>

          <HexWing
            items={data.right}
            side="right"
            onHoverStart={handleHoverStart}
            onHoverEnd={handleHoverEnd}
          />
        </div>
      </div>
    </section>
  );
}