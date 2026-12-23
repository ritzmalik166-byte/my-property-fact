'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Split from './MpfSplit';
import PropertyCard from './PropertyCard';
import MpfScrollNav from './MpfScrollNav';
import { EXPLORE_PROJECTS, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';
import { gsap, prefersReducedMotion } from '../animations/mpfGsap';

const FILTER_TABS = ['All', 'Residential', 'Commercial'];

export default function ExploreProjectsSection({
  projects = EXPLORE_PROJECTS,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onClearSearch,
  savedIds,
  comparedIds,
  onToggleSave,
  onToggleCompare,
  onViewDetails,
}) {
  const scrollRef = useRef(null);
  const sourceList = projects?.length ? projects : EXPLORE_PROJECTS;

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionHeader(el);
    animateSectionCards(el, '.mpf-anim-card', 0.08);
  }, []);

  const isFirstFilterRenderRef = useRef(true);
  useEffect(() => {
    if (isFirstFilterRenderRef.current) {
      isFirstFilterRenderRef.current = false;
      return;
    }
    if (prefersReducedMotion() || !scrollRef.current) return;
    const cards = scrollRef.current.querySelectorAll('.mpf-anim-card');
    if (!cards.length) return;
    gsap.killTweensOf(cards);
    gsap.fromTo(
      cards,
      { y: 26, opacity: 0, transition: 'none', willChange: 'transform, opacity' },
      {
        y: 0,
        opacity: 1,
        duration: 0.72,
        stagger: { amount: Math.min(0.2, cards.length * 0.04), from: 'start' },
        ease: 'power3.out',
        force3D: true,
        clearProps: 'transform,opacity,transition,willChange',
      }
    );
  }, [activeCategory, searchQuery]);

  const filteredProjects = sourceList.filter((proj) => {
    const matchesCategory = activeCategory === 'All' || proj.category === activeCategory;
    if (!matchesCategory) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      proj.title.toLowerCase().includes(q) ||
      (proj.address || '').toLowerCase().includes(q) ||
      proj.developer.toLowerCase().includes(q) ||
      proj.location.toLowerCase().includes(q)
    );
  });

  const visibleProjects = filteredProjects.length > 0 ? filteredProjects : sourceList;

  return (
    <section ref={sectionRef} className="mpf-cream-band" id="explore-projects">
      <div className="mpf-container">
        <div className="mpf-section-header">
          <div>
            <p className="mpf-eyebrow">EXPLORE TOP PROJECTS</p>
            <Split
              as="h2"
              text="Explore Our Premier Residential Projects"
              by="words"
              className="mpf-section-title"
            />
            <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <div className="mpf-pill-tabs" role="tablist" aria-label="Filter Premier Projects">
                {FILTER_TABS.map((tab) => {
                  const isActive = activeCategory === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`mpf-pill-tab ${isActive ? 'mpf-pill-tab--active' : ''}`}
                      onClick={() => onSelectCategory(tab)}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="mpf-explore-filter-bg"
                          style={{
                            position: 'absolute',
                            inset: 0,
                            borderRadius: 999,
                            background: '#12382c',
                            zIndex: 0,
                          }}
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        />
                      )}
                      <span style={{ position: 'relative', zIndex: 1 }}>{tab}</span>
                    </button>
                  );
                })}
              </div>

              {searchQuery && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  style={{
                    border: '1px solid #12382c',
                    background: '#e8f0ed',
                    color: '#12382c',
                    borderRadius: 999,
                    padding: '6px 14px',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Filter: &ldquo;{searchQuery}&rdquo; {filteredProjects.length === 0 ? '(showing all)' : ''} ×
                </button>
              )}
            </div>
          </div>

          <Link
            href={
              activeCategory === 'Residential'
                ? '/projects/residential'
                : activeCategory === 'Commercial'
                  ? '/projects/commercial'
                  : '/projects'
            }
            className="mpf-view-all-link"
          >
            <span>View all properties</span>
            <span className="mpf-circle-arrow" aria-hidden="true">
              <img src={asset('5484f5dc146402d0.svg')} alt="" width={13} height={13} />
            </span>
          </Link>
        </div>
        <div ref={scrollRef} className="mpf-explore-scroll-row">
          {visibleProjects.map((property) => (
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

        <MpfScrollNav
          contained
          scrollRef={scrollRef}
          step={340}
          label="Premier Projects"
          watchKey={`${activeCategory}-${searchQuery}-${visibleProjects.length}`}
        />
      </div>
    </section>
  );
}
