'use client';

import Link from 'next/link';
import Navbar from '../Navbar';
import Split from '../MpfSplit';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { runSubHeroEntrance } from '../../animations/heroAnimations';

export default function MpfCalculatorHero({
  breadcrumbs = [],
  title = '',
  subtitle = '',
  badges = {},
  onPostProperty,
  onOpenContact,
  onOpenProfile,
  savedCount = 0,
}) {
  const {
    topLeft = '/figma-implementation/assets/calculators/hero-home.svg',
    bottomLeft = '/figma-implementation/assets/calculators/hero-shield.svg',
    topRight = '/figma-implementation/assets/calculators/hero-percent.svg',
    bottomRight = '/figma-implementation/assets/calculators/hero-wallet.svg',
  } = badges;

  const heroRef = useScrollAnimation(
    (el) =>
      runSubHeroEntrance(el, {
        variant: 'calculator',
        titleSelector: '.mpf-calc-hero__title',
        subtitleSelector: '.mpf-calc-hero__subtitle',
        breadcrumbSelector: '.mpf-calc-hero__breadcrumb',
        pillSelector: '',
        floatSelector: '.mpf-calc-hero__float, .mpf-calc-hero__sparkle',
        useCharSplit: false,
      }),
    [title]
  );

  return (
    <section ref={heroRef} className="mpf-calc-hero" aria-label={title || 'Calculator'}>
      <div className="mpf-calc-hero__ambient" aria-hidden="true">
        <div className="mpf-calc-hero__glow mpf-calc-hero__glow--center" />
        <div className="mpf-calc-hero__glow mpf-calc-hero__glow--top-left" />
        <div className="mpf-calc-hero__glow mpf-calc-hero__glow--bottom-right" />
      </div>

      <Navbar
        onPostProperty={onPostProperty}
        onOpenContact={onOpenContact}
        onOpenProfile={onOpenProfile}
        savedCount={savedCount}
      />

      <div className="mpf-calc-hero__container">
        <div className="mpf-calc-hero__float mpf-calc-hero__float--tl" aria-hidden="true">
          <img src={topLeft} alt="" width={24} height={24} />
        </div>

        <div className="mpf-calc-hero__sparkle mpf-calc-hero__sparkle--left" aria-hidden="true">
          <img
            src="/figma-implementation/assets/calculators/sparkle-left.svg"
            alt=""
            width={28}
            height={28}
          />
        </div>

        <div className="mpf-calc-hero__float mpf-calc-hero__float--bl" aria-hidden="true">
          <img src={bottomLeft} alt="" width={20} height={20} />
        </div>

        <div className="mpf-calc-hero__sparkle mpf-calc-hero__sparkle--right" aria-hidden="true">
          <img
            src="/figma-implementation/assets/calculators/sparkle-right.svg"
            alt=""
            width={28}
            height={28}
          />
        </div>

        <div className="mpf-calc-hero__float mpf-calc-hero__float--tr" aria-hidden="true">
          <img src={topRight} alt="" width={24} height={24} />
        </div>

        <div className="mpf-calc-hero__float mpf-calc-hero__float--br" aria-hidden="true">
          <img src={bottomRight} alt="" width={20} height={20} />
        </div>

        <div className="mpf-calc-hero__copy">
          {breadcrumbs.length > 0 ? (
            <nav className="mpf-calc-hero__breadcrumb" aria-label="Breadcrumb">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <span
                    key={`${crumb.label}-${idx}`}
                    className="mpf-calc-hero__crumb-item"
                  >
                    {idx > 0 ? (
                      <span className="mpf-calc-hero__crumb-sep" aria-hidden="true">
                        &gt;
                      </span>
                    ) : null}
                    {isLast || !crumb.href ? (
                      <span className="mpf-calc-hero__crumb-current">{crumb.label}</span>
                    ) : (
                      <Link href={crumb.href}>{crumb.label}</Link>
                    )}
                  </span>
                );
              })}
            </nav>
          ) : null}

          <Split as="h1" text={title} by="words" className="mpf-calc-hero__title" />

          {subtitle ? <p className="mpf-calc-hero__subtitle">{subtitle}</p> : null}
        </div>
      </div>
    </section>
  );
}

