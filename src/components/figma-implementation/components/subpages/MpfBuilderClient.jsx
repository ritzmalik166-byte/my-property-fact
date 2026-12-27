'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Navbar from '../Navbar';
import Split from '../MpfSplit';
import PropertyCard from '../PropertyCard';
import MpfSubpageShell from './MpfSubpageShell';
import MpfDirectoryPagination from './MpfDirectoryPagination';
import { formatCompactPrice, mapProjectToListingItem } from '../../data/mpfLiveAdapters';
import { parsePriceToCrore } from '@/app/_global_components/projectFilterUtils';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { runSubHeroEntrance } from '../../animations/heroAnimations';
import {
  animateExpandHairline,
  animateFilterEntrance,
  animateImageMaskReveal,
  animateSectionCards,
} from '../../animations/scrollAnimations';
import { animateMaskedHeadline, animateParagraphStagger } from '../../animations/textAnimations';

function BuilderSparkle({ side }) {
  return (
    <svg
      className={`mpf-builder-hero__sparkle mpf-builder-hero__sparkle--${side}`}
      width="48"
      height="48"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="10" cy="11" r="2.2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="25" cy="8" r="1.4" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M32 16L34.5 22.5L41 25L34.5 27.5L32 34L29.5 27.5L23 25L29.5 22.5L32 16Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const ITEMS_PER_PAGE = 12;

export default function MpfBuilderClient({
  builderName = 'Builder',
  builderDescription = '',
  initialProjects = [],
  directoryRows,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [descExpanded, setDescExpanded] = useState(false);
  const [savedIds, setSavedIds] = useState([]);
  const [comparedIds, setComparedIds] = useState([]);
  const [modalState, setModalState] = useState(null);

  const projects = useMemo(
    () =>
      (Array.isArray(initialProjects) ? initialProjects : [])
        .map((proj, idx) => mapProjectToListingItem(proj, idx))
        .filter(Boolean),
    [initialProjects]
  );

  const startingPriceLabel = useMemo(() => {
    const validPrices = projects
      .map((p) => ({
        cr: parsePriceToCrore(p.projectPrice),
        raw: p.projectPrice,
      }))
      .filter((entry) => Number.isFinite(entry.cr) && entry.cr > 0)
      .sort((a, b) => a.cr - b.cr);

    if (!validPrices.length) return 'On Request';
    const formatted = formatCompactPrice(validPrices[0].raw);
    return formatted.prefix && formatted.prefix !== 'On request'
      ? `${formatted.prefix}*`
      : 'On Request';
  }, [projects]);

  const totalPages = Math.max(1, Math.ceil(projects.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const pageItems = projects.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const heroRef = useScrollAnimation(
    (el) =>
      runSubHeroEntrance(el, {
        variant: 'builder',
        titleSelector: '.mpf-builder-hero__title',
        subtitleSelector: '',
        breadcrumbSelector: '.mpf-sub-hero__breadcrumb',
        pillSelector: '.mpf-builder-hero__stat',
        hairlineSelector: '.mpf-builder-hero__line',
        floatSelector: '.mpf-builder-hero__sparkle',
        useCharSplit: true,
      }),
    [builderName]
  );

  const aboutRef = useScrollAnimation((el) => {
    animateExpandHairline(el, '.mpf-builder-about__bar', { origin: 'center center' });
    animateParagraphStagger(el, '.mpf-builder-about__eyebrow, .mpf-builder-about__text, .mpf-builder-about__toggle');
  }, [builderName]);

  const gridWrapRef = useRef(null);
  const projectsRef = useScrollAnimation((el) => {
    animateMaskedHeadline(el, '.mpf-builder-projects__title');
    animateSectionCards(el, '.mpf-anim-card', 0.065);
    animateImageMaskReveal(el, '.mpf-prop-media-link > img', {
      direction: 'bottom',
      scale: 1.07,
      duration: 0.92,
      stagger: 0.05,
    });
  }, [builderName]);

  const firstPageRenderRef = useRef(true);
  useEffect(() => {
    if (firstPageRenderRef.current) {
      firstPageRenderRef.current = false;
      return;
    }
    if (gridWrapRef.current) {
      animateFilterEntrance(gridWrapRef.current, '.mpf-anim-card', { y: 24, duration: 0.68 });
    }
  }, [safePage]);

  const toggleSave = (property) => {
    setSavedIds((prev) =>
      prev.includes(property.id) ? prev.filter((id) => id !== property.id) : [...prev, property.id]
    );
  };

  const toggleCompare = (property) => {
    setComparedIds((prev) => {
      if (prev.includes(property.id)) return prev.filter((id) => id !== property.id);
      if (prev.length >= 3) return [...prev.slice(1), property.id];
      return [...prev, property.id];
    });
  };

  return (
    <MpfSubpageShell
      modalState={modalState}
      onCloseModal={() => setModalState(null)}
      allProperties={projects}
      comparedIds={comparedIds}
      onToggleCompare={toggleCompare}
      savedIds={savedIds}
      directoryRows={directoryRows}
    >
      {/* Builder Hero (Figma 1983:11382) */}
      <section ref={heroRef} className="mpf-builder-hero" aria-label={builderName}>
        <div className="mpf-builder-hero__bg-layers" aria-hidden="true">
          <div className="mpf-builder-hero__glow" />
          <img
            src="/figma-implementation/assets/pages/hero-skyline.svg"
            alt=""
            className="mpf-builder-hero__skyline"
          />
        </div>

        <Navbar
          onPostProperty={() => setModalState({ type: 'post', title: 'Post Your Property' })}
          onOpenContact={(title) => setModalState({ type: 'lead', title })}
          onOpenProfile={() => setModalState({ type: 'profile', title: 'Your Saved Shortlist' })}
          savedCount={savedIds.length}
        />

        <div className="mpf-builder-hero__inner">
          <BuilderSparkle side="left" />
          <BuilderSparkle side="right" />

          <nav className="mpf-sub-hero__breadcrumb" aria-label="Breadcrumb">
            <Link href="/mpf">Home</Link>
            <span className="mpf-sub-hero__breadcrumb-sep" aria-hidden="true">
              &gt;
            </span>
            <Link href="/mpf/projects">Projects</Link>
            <span className="mpf-sub-hero__breadcrumb-sep" aria-hidden="true">
              &gt;
            </span>
            <span className="mpf-sub-hero__breadcrumb-current">{builderName}</span>
          </nav>

          <div className="mpf-builder-hero__heading-row">
            <span className="mpf-builder-hero__line" aria-hidden="true" />
            <Split
              as="h1"
              id="mpf-page-heading"
              text={builderName}
              by="chars"
              className="mpf-builder-hero__title"
            />
            <span className="mpf-builder-hero__line" aria-hidden="true" />
          </div>

          <div className="mpf-builder-hero__snapshot">
            <div className="mpf-builder-hero__stat">
              <div className="mpf-builder-hero__stat-val">{projects.length}</div>
              <div className="mpf-builder-hero__stat-label">Featured Projects</div>
            </div>

            <span className="mpf-builder-hero__stat-sep" aria-hidden="true" />

            <div className="mpf-builder-hero__stat">
              <div className="mpf-builder-hero__stat-val">{startingPriceLabel}</div>
              <div className="mpf-builder-hero__stat-label">Starting Price</div>
            </div>
          </div>
        </div>
      </section>

      {/* About The Developer (Figma 1983:11414) */}
      {builderDescription ? (
        <section ref={aboutRef} className="mpf-builder-about" aria-label={`About ${builderName}`}>
          <div className="mpf-builder-about__inner">
            <div className="mpf-builder-about__eyebrow-row">
              <span className="mpf-builder-about__bar" aria-hidden="true" />
              <span className="mpf-builder-about__eyebrow">ABOUT THE DEVELOPER</span>
              <span className="mpf-builder-about__bar" aria-hidden="true" />
            </div>

            <p
              className={`mpf-builder-about__text ${
                !descExpanded && builderDescription.length > 520 ? 'is-clamped' : ''
              }`}
            >
              {builderDescription}
            </p>

            {builderDescription.length > 520 ? (
              <button
                type="button"
                className="mpf-builder-about__toggle"
                onClick={() => setDescExpanded((v) => !v)}
              >
                {descExpanded ? 'Show less' : 'Read full profile'}
              </button>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Projects by Builder (Figma 1983:11420) */}
      <main ref={projectsRef} className="mpf-builder-projects">
        <div className="mpf-container">
          <h2 className="mpf-builder-projects__title">Projects by {builderName}</h2>

          {pageItems.length === 0 ? (
            <div className="mpf-dir-empty">
              <h3>No Projects Found</h3>
              <p>Currently there are no active listings available for {builderName}.</p>
              <Link href="/mpf/projects" className="mpf-dir-search-btn">
                Browse All Projects
              </Link>
            </div>
          ) : (
            <div ref={gridWrapRef} className="mpf-builder-projects__grid">
              {pageItems.map((item) => (
                <PropertyCard
                  key={item.id}
                  property={item}
                  variant="vertical"
                  isSaved={savedIds.includes(item.id)}
                  isCompared={comparedIds.includes(item.id)}
                  onToggleSave={toggleSave}
                  onToggleCompare={toggleCompare}
                  onViewDetails={(prop) =>
                    setModalState({ type: 'property', title: prop.title, property: prop })
                  }
                />
              ))}
            </div>
          )}

          {totalPages > 1 ? (
            <MpfDirectoryPagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={projects.length}
              itemLabel={`${builderName} Projects`}
              onPageChange={(nextPage) => {
                setCurrentPage(nextPage);
                window.scrollTo({ top: 320, behavior: 'smooth' });
              }}
              variant="directory"
            />
          ) : null}
        </div>
      </main>
    </MpfSubpageShell>
  );
}
