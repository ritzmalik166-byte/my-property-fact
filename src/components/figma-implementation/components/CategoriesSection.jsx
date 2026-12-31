'use client';

import { useRef } from 'react';
import Split from './MpfSplit';
import MpfScrollNav from './MpfScrollNav';
import { CATEGORIES, asset } from '../data/mpfData';
import { getSafeOptimizedImageProps } from '@/lib/optimizedImage';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function CategoriesSection({ onSelectCategory }) {
  const scrollRef = useRef(null);

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionHeader(el);
    animateSectionCards(el, '.mpf-category-card', 0.08);
  }, []);

  const handleCategoryClick = (filterValue) => {
    onSelectCategory?.(filterValue);
    const el = document.getElementById('explore-projects');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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
              Our experts hand-pick these properties based on location advantage,builder reputation, and price justification.
            </p>
          </div>
        </div>

        <div ref={scrollRef} className="mpf-categories-grid mpf-mobile-hscroll">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="mpf-category-card"
              onClick={() => handleCategoryClick(cat.filterValue)}
            >
              <img
                {...getSafeOptimizedImageProps({
                  src: cat.image,
                  width: 600,
                  height: 440,
                  alt: cat.title,
                  sizes: '(max-width: 767px) 280px, (max-width: 1199px) 46vw, 25vw',
                  quality: 70,
                })}
                alt={cat.title}
                loading="lazy"
                decoding="async"
                className="mpf-category-bg"
              />
              <div className="mpf-category-scrim" aria-hidden="true" />
              <span className="mpf-category-pill">{cat.count}</span>

              <div className="mpf-category-bottom">
                <div>
                  <h3 className="mpf-category-title">{cat.title}</h3>
                  <p className="mpf-category-sub">{cat.subtitle}</p>
                </div>
                <span className="mpf-category-arrow" aria-hidden="true">
                  <img src={asset('95cdcf44fc6913cc.svg')} alt="" width={14} height={14} />
                </span>
              </div>
            </button>
          ))}
        </div>
        <MpfScrollNav contained scrollRef={scrollRef} step={300} label="Property categories" mobileOnly />
      </div>
    </section>
  );
}
