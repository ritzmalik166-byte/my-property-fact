'use client';

import { useRef } from 'react';
import Link from 'next/link';
import Split from './MpfSplit';
import PropertyCard from './PropertyCard';
import MpfScrollNav from './MpfScrollNav';
import { NEW_LAUNCHES, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateImageMaskReveal, animateSectionCards, animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function NewLaunchesSection({
  projects = NEW_LAUNCHES,
  subtitle = 'Explore new Residential & Commercial Properties near Delhi NCR.',
  viewAllHref = '/projects/new-launches',
  savedIds,
  comparedIds,
  onToggleSave,
  onToggleCompare,
  onViewDetails,
}) {
  const scrollRef = useRef(null);
  const list = projects?.length ? projects : NEW_LAUNCHES;

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionHeader(el);
    animateSectionCards(el, '.mpf-anim-card', 0.075);
    animateImageMaskReveal(el, '.mpf-prop-media-link > img', {
      direction: 'bottom',
      scale: 1.08,
      duration: 0.95,
      stagger: 0.055,
    });
  }, []);

  return (
    <section ref={sectionRef} className="mpf-cream-band" id="new-launches">
      <div className="mpf-container">
        <div className="mpf-section-header">
          <div>
            <p className="mpf-eyebrow">FEATURED</p>
            <Split
              as="h2"
              text="New Property Launches"
              by="words"
              className="mpf-section-title"
            />
            <p className="mpf-section-subtitle">
              {subtitle}
            </p>
          </div>

          <Link href={viewAllHref || '/mpf/projects/new-launch'} className="mpf-view-all-link">
            <span>View all properties</span>
            <span className="mpf-circle-arrow" aria-hidden="true">
              <img src={asset('5484f5dc146402d0.svg')} alt="" width={13} height={13} />
            </span>
          </Link>
        </div>
        <div ref={scrollRef} className="mpf-cards-scroll-row">
          {list.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              variant="horizontal"
              isSaved={savedIds.includes(property.id)}
              isCompared={comparedIds.includes(property.id)}
              onToggleSave={onToggleSave}
              onToggleCompare={onToggleCompare}
              onViewDetails={onViewDetails}
            />
          ))}
        </div>

        <MpfScrollNav contained scrollRef={scrollRef} step={560} label="New Property Launches" />
      </div>
    </section>
  );
}
