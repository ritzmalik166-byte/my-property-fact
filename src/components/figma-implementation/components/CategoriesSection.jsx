'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Split from './MpfSplit';
import MpfScrollNav from './MpfScrollNav';
import { CATEGORIES, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateImageMaskReveal, animateSectionCards, animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';
import { ScrollTrigger, prefersReducedMotion } from '../animations/mpfGsap';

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
    const duration = 1250;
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
    animateImageMaskReveal(el, '.mpf-category-bg', {
      direction: 'bottom',
      scale: 1.08,
      duration: 0.98,
      stagger: 0.06,
    });
    if (scrollRef.current) {
      ScrollTrigger.create({
        trigger: scrollRef.current,
        start: 'top 86%',
        once: true,
        onEnter: () => setCountStarted(true),
      });
    }
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setCountStarted(true);
    }
  }, []);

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
              href={cat.href || '/mpf/projects'}
              className="mpf-category-card"
              onClick={() => onSelectCategory?.(cat.filterValue)}
            >
              <Image
                src={cat.image}
                alt={cat.title}
                width={600}
                height={700}
                sizes="(max-width: 768px) 50vw, 315px"
                loading="lazy"
                quality={75}
                className="mpf-category-bg"
              />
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
