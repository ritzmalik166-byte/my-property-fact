'use client';

import { useState } from 'react';
import Link from 'next/link';
import Navbar from '../Navbar';
import Split from '../MpfSplit';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { runSubHeroEntrance } from '../../animations/heroAnimations';
import {
  buildCityMonumentImageUrl,
  DEFAULT_CITY_MONUMENT_IMAGE,
} from '@/lib/cityMonumentImageUrl';

const HERO_VARIANTS = {
  projects: [
    '/figma-implementation/assets/pages/proj-hero-icon-1.svg',
    '/figma-implementation/assets/pages/proj-hero-icon-2.svg',
    '/figma-implementation/assets/pages/proj-hero-icon-3.svg',
    '/figma-implementation/assets/pages/proj-hero-icon-4.svg',
  ],
  blog: [
    '/figma-implementation/assets/pages/blog-hero-icon-1.svg',
    '/figma-implementation/assets/pages/blog-hero-icon-2.svg',
    '/figma-implementation/assets/pages/blog-hero-icon-3.svg',
    '/figma-implementation/assets/pages/blog-hero-icon-4.svg',
  ],
};

function SparkleCluster({ side }) {
  return (
    <svg
      className={`mpf-sub-hero__sparkle mpf-sub-hero__sparkle--${side}`}
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="9" cy="11" r="2.2" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M28 11L30 16L35 18L30 20L28 25L26 20L21 18L26 16L28 11Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="19" cy="31" r="1.5" fill="currentColor" />
    </svg>
  );
}

export default function MpfSubHero({
  mode = 'architectural',
  variant = 'projects',
  breadcrumbs = [],
  title = '',
  subtitle = '',
  countLabel = '',
  monumentImage = '',
  cityName = '',
  onPostProperty,
  onOpenContact,
  onOpenProfile,
  savedCount = 0,
}) {
  const [cityBgSrc, setCityBgSrc] = useState(() =>
    monumentImage ? buildCityMonumentImageUrl(monumentImage) : DEFAULT_CITY_MONUMENT_IMAGE
  );

  const isCity = mode === 'city';
  const icons = HERO_VARIANTS[variant] || HERO_VARIANTS.projects;

  const heroRef = useScrollAnimation(
    (el) =>
      runSubHeroEntrance(el, {
        variant: isCity ? 'city' : variant,
        titleSelector: '.mpf-sub-hero__title',
        subtitleSelector: '.mpf-sub-hero__subtitle',
        breadcrumbSelector: '.mpf-sub-hero__breadcrumb',
        pillSelector: '.mpf-sub-hero__count-pill',
        floatSelector: '.mpf-sub-hero__float, .mpf-sub-hero__sparkle',
        bannerImgSelector: isCity ? '.mpf-city-hero__img' : '',
        useCharSplit: false,
      }),
    [mode, variant]
  );

  return (
    <section
      ref={heroRef}
      className={
        isCity
          ? 'mpf-city-hero'
          : `mpf-sub-hero ${variant === 'blog' ? 'mpf-blog-hero' : ''}`
      }
      aria-label={title || 'Page header'}
    >
      {isCity ? (
        <div className="mpf-city-hero__media" aria-hidden="true">
          <img
            src={cityBgSrc}
            alt={cityName ? `${cityName} landmark` : 'City skyline'}
            className="mpf-city-hero__img"
            onError={() => {
              if (cityBgSrc !== DEFAULT_CITY_MONUMENT_IMAGE) {
                setCityBgSrc(DEFAULT_CITY_MONUMENT_IMAGE);
              }
            }}
          />
          <div className="mpf-city-hero__scrim" />
        </div>
      ) : (
        <div className="mpf-sub-hero__bg-layers" aria-hidden="true">
          <div className="mpf-sub-hero__radial" />
          <img
            src="/figma-implementation/assets/pages/hero-blueprint-grid.svg"
            alt=""
            className="mpf-sub-hero__blueprint"
          />
          {variant !== 'blog' ? (
            <img
              src="/figma-implementation/assets/pages/hero-skyline.svg"
              alt=""
              className="mpf-sub-hero__skyline"
            />
          ) : null}
        </div>
      )}

      <Navbar
        onPostProperty={onPostProperty}
        onOpenContact={onOpenContact}
        onOpenProfile={onOpenProfile}
        savedCount={savedCount}
      />

      <div className={`mpf-sub-hero__inner ${isCity ? 'mpf-city-hero__inner' : ''}`}>
        {!isCity ? (
          <>
            <div className="mpf-sub-hero__float mpf-sub-hero__float--tl" aria-hidden="true">
              <img src={icons[0]} alt="" width={28} height={28} />
            </div>
            <div className="mpf-sub-hero__float mpf-sub-hero__float--bl" aria-hidden="true">
              <img src={icons[1]} alt="" width={24} height={24} />
            </div>
            <div className="mpf-sub-hero__float mpf-sub-hero__float--tr" aria-hidden="true">
              <img src={icons[2]} alt="" width={28} height={28} />
            </div>
            <div className="mpf-sub-hero__float mpf-sub-hero__float--br" aria-hidden="true">
              <img src={icons[3]} alt="" width={24} height={24} />
            </div>
            <SparkleCluster side="left" />
            <SparkleCluster side="right" />
          </>
        ) : null}

        {breadcrumbs.length > 0 ? (
          <nav className="mpf-sub-hero__breadcrumb" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <span key={`${crumb.label}-${idx}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  {idx > 0 ? (
                    <span className="mpf-sub-hero__breadcrumb-sep" aria-hidden="true">
                      &rsaquo;
                    </span>
                  ) : null}
                  {isLast || !crumb.href ? (
                    <span className="mpf-sub-hero__breadcrumb-current">{crumb.label}</span>
                  ) : (
                    <Link href={crumb.href}>{crumb.label}</Link>
                  )}
                </span>
              );
            })}
          </nav>
        ) : null}

        <Split
          as="h1"
          id="mpf-page-heading"
          text={title}
          by="words"
          className="mpf-sub-hero__title"
        />

        {subtitle ? <p className="mpf-sub-hero__subtitle">{subtitle}</p> : null}

        {countLabel ? (
          <div className="mpf-sub-hero__count-pill">
            <span className="mpf-sub-hero__count-dot" aria-hidden="true" />
            <span>{countLabel}</span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
