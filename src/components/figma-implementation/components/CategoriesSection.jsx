'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Split from './MpfSplit';
import MpfScrollNav from './MpfScrollNav';
import { CATEGORIES, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';
import { prefersReducedMotion } from '../animations/mpfGsap';

function AnimatedCategoryCount({ countText, started }) {
  const raw = String(countText || '');
  const match = raw.match(/^([\d,]+)(.*)$/);
  const target = match ? Number.parseInt(match[1].replace(/,/g, ''), 10) : null;
  const suffix = match ? match[2] : '';
  const [displayNum, setDisplayNum] = useState(0);

  useEffect(() => {
    if (!Number.isFinite(target) || target === null) return undefined;
    if (!started) {
      setDisplayNum(0);
      return undefined;
    }
    if (prefersReducedMotion()) {
      setDisplayNum(target);
      return undefined;
    }

    let rafId = 0;
    const duration = 900;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayNum(Math.round(target * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, started]);

  if (!Number.isFinite(target) || target === null) return raw;
  return `${displayNum.toLocaleString('en-IN')}${suffix}`;
}

export default function CategoriesSection({ categories = CATEGORIES, onSelectCategory }) {
  const scrollRef = useRef(null);
  const [countStarted, setCountStarted] = useState(false);
  const list = categories?.length ? categories : CATEGORIES;

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionHeader(el);
    animateSectionCards(el, '.mpf-category-card', 0.08);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || countStarted) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setCountStarted(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setCountStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.18 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [sectionRef, countStarted]);

  return (
    <section ref={sectionRef} className="mpf-categories" id="categories">
      <div className="mpf-container">
        <div className="mpf-section-header mpf-section-header--center">
          <div>
            <Split
              as="h2"
              text="What Are You Looking For?"
              by="words"
              className="mpf-section-title"
            />
            <p className="mpf-section-subtitle">
              Our experts hand-pick these properties based on location advantage, builder reputation, and price justification.
            </p>
          </div>
        </div>

        <div ref={scrollRef} className="mpf-categories-grid mpf-mobile-hscroll">
          {list.map((cat) => (
            <Link
              key={cat.id}
              href={cat.href || '/projects'}
              className="mpf-category-card"
              onClick={() => onSelectCategory?.(cat.filterValue)}
            >
              <img src={cat.image} alt={cat.title} className="mpf-category-bg" />
              <div className="mpf-category-scrim" aria-hidden="true" />
              <span className="mpf-category-pill">
                <AnimatedCategoryCount countText={cat.count} started={countStarted} />
              </span>

              <div className="mpf-category-bottom">
                <div>
                  <h3 className="mpf-category-title">{cat.title}</h3>
                  <p className="mpf-category-sub">{cat.subtitle}</p>
                </div>
                <span className="mpf-category-arrow" aria-hidden="true">
                  <img src={asset('95cdcf44fc6913cc.svg')} alt="" width={14} height={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
        <MpfScrollNav contained scrollRef={scrollRef} step={300} label="Property categories" mobileOnly />
      </div>
    </section>
  );
}
