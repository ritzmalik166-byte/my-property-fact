'use client';

import { useRef } from 'react';
import Split from './MpfSplit';
import PropertyCard from './PropertyCard';
import MpfScrollNav from './MpfScrollNav';
import { POPULAR_PROJECTS, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function PopularProjectsSection({
  savedIds,
  comparedIds,
  onToggleSave,
  onToggleCompare,
  onViewDetails,
}) {
  const scrollRef = useRef(null);

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionHeader(el);
    animateSectionCards(el, '.mpf-anim-card', 0.08);
  }, []);

  return (
    <section ref={sectionRef} className="mpf-cream-band" id="popular-projects">
      <div className="mpf-container">
        <div className="mpf-section-header">
          <div>
            <p className="mpf-eyebrow">FEATURED</p>
            <Split
              as="h2"
              text="Popular Projects"
              by="words"
              className="mpf-section-title"
            />
            <p className="mpf-section-subtitle">
              Explore the best-selling Properties today nearby Delhi.
            </p>
          </div>

          <a href="#explore-projects" className="mpf-view-all-link">
            <span>View all properties</span>
            <span className="mpf-circle-arrow" aria-hidden="true">
              <img src={asset('5484f5dc146402d0.svg')} alt="" width={13} height={13} />
            </span>
          </a>
        </div>

        <div ref={scrollRef} className="mpf-cards-grid-3 mpf-mobile-hscroll">
          {POPULAR_PROJECTS.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              variant="vertical"
              isSaved={savedIds.includes(property.id)}
              isCompared={comparedIds.includes(property.id)}
              onToggleSave={onToggleSave}
              onToggleCompare={onToggleCompare}
              onViewDetails={onViewDetails}
            />
          ))}
        </div>
        <MpfScrollNav contained scrollRef={scrollRef} step={310} label="Popular projects" mobileOnly />
      </div>
    </section>
  );
}
