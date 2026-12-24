'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Navbar from '../Navbar';
import PropertyCard from '../PropertyCard';
import MpfSubpageShell from './MpfSubpageShell';
import MpfDirectoryPagination from './MpfDirectoryPagination';
import { formatCompactPrice, mapProjectToListingItem } from '../../data/mpfLiveAdapters';
import { parsePriceToCrore } from '@/app/_global_components/projectFilterUtils';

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
      <section className="mpf-builder-hero" aria-label={builderName}>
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
            <h1 id="mpf-page-heading" className="mpf-builder-hero__title">
              {builderName}
            </h1>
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
        <section className="mpf-builder-about" aria-label={`About ${builderName}`}>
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
      <main className="mpf-builder-projects">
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
            <div className="mpf-builder-projects__grid">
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
