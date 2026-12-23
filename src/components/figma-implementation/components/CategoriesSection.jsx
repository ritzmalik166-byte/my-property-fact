'use client';

import { useRef } from 'react';
import Link from 'next/link';
import Split from './MpfSplit';
import MpfScrollNav from './MpfScrollNav';
import { CATEGORIES, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function CategoriesSection({ categories = CATEGORIES, onSelectCategory }) {
  const scrollRef = useRef(null);
  const list = categories?.length ? categories : CATEGORIES;

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionHeader(el);
    animateSectionCards(el, '.mpf-category-card', 0.08);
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
              href={cat.href || '/projects'}
              className="mpf-category-card"
              onClick={() => onSelectCategory?.(cat.filterValue)}
            >
              <img src={cat.image} alt={cat.title} className="mpf-category-bg" />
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
            </Link>
          ))}
        </div>
        <MpfScrollNav contained scrollRef={scrollRef} step={300} label="Property categories" mobileOnly />
      </div>
    </section>
  );
}
