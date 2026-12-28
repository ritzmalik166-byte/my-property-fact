'use client';

import Link from 'next/link';
import Navbar from '../Navbar';
import { ABOUT_HERO_CARDS, aboutAsset } from '../../data/mpfAboutData';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../../animations/scrollAnimations';

function HeroDoodleCluster({ variantClass }) {
  return (
    <div className={`mpf-about-hero__doodle ${variantClass}`} aria-hidden="true">
      <img
        src={aboutAsset('hero-doodle-sparkle.svg')}
        alt=""
        width={26}
        height={22}
        className="mpf-about-hero__doodle-piece mpf-about-hero__doodle-piece--sparkle"
      />
      <img
        src={aboutAsset('hero-doodle-dot-1.svg')}
        alt=""
        width={8}
        height={8}
        className="mpf-about-hero__doodle-piece mpf-about-hero__doodle-piece--dot1"
      />
      <img
        src={aboutAsset('hero-doodle-circle.svg')}
        alt=""
        width={12}
        height={12}
        className="mpf-about-hero__doodle-piece mpf-about-hero__doodle-piece--circle"
      />
      <img
        src={aboutAsset('hero-doodle-dot-2.svg')}
        alt=""
        width={9}
        height={9}
        className="mpf-about-hero__doodle-piece mpf-about-hero__doodle-piece--dot2"
      />
    </div>
  );
}

export default function AboutHeroSection({
  platformStats = null,
  onPostProperty,
  onOpenContact,
  onOpenProfile,
  savedCount = 0,
}) {
  const heroCards = ABOUT_HERO_CARDS.map((card) => {
    if (!platformStats) return card;
    if (card.id === 'cities-covered' && platformStats.cities > 0) {
      return { ...card, label: `${platformStats.cities}+ Cities Covered` };
    }
    if (card.id === 'builders-network' && platformStats.builders > 0) {
      return { ...card, label: `${platformStats.builders}+ Builders` };
    }
    return card;
  });
  const heroRef = useScrollAnimation((el) => {
    animateSectionHeader(el, '.mpf-about-hero-anim');
    animateSectionCards(el, '.mpf-about-hero__card', 0.08);
  }, []);

  return (
    <section ref={heroRef} className="mpf-about-hero">
      <div className="mpf-about-hero__emerald-band">
        <HeroDoodleCluster variantClass="mpf-about-hero__doodle--right" />
        <HeroDoodleCluster variantClass="mpf-about-hero__doodle--left" />

        <Navbar
          onPostProperty={onPostProperty}
          onOpenContact={onOpenContact}
          onOpenProfile={onOpenProfile}
          savedCount={savedCount}
        />

        <div className="mpf-about-hero__content">
          <nav className="mpf-about-hero__breadcrumb mpf-about-hero-anim" aria-label="Breadcrumb">
            <Link href="/mpf">Home</Link>
            <span aria-hidden="true">&gt;</span>
            <span className="mpf-about-hero__breadcrumb-current">About Us</span>
          </nav>

          <div className="mpf-about-hero__heading-row mpf-about-hero-anim">
            <img
              src={aboutAsset('hero-gold-line.svg')}
              alt=""
              width={187}
              height={2}
              aria-hidden="true"
              className="mpf-about-hero__gold-line"
            />
            <h1 className="mpf-about-hero__title">About Us</h1>
            <img
              src={aboutAsset('hero-gold-line.svg')}
              alt=""
              width={187}
              height={2}
              aria-hidden="true"
              className="mpf-about-hero__gold-line"
            />
          </div>

          <p className="mpf-about-hero__subtitle mpf-about-hero-anim">
            At My Property Fact, transparency, trust, and innovation are at the heart of everything
            we do across India&apos;s real estate journey.
          </p>
        </div>

        <div className="mpf-about-hero__curve" aria-hidden="true" />
      </div>

      <div className="mpf-about-hero__cards-wrap">
        <div className="mpf-about-hero__cards-grid">
          {heroCards.map((card) => (
            <div
              key={card.id}
              className={`mpf-about-hero__card mpf-about-hero__card--${card.variant}`}
            >
              <img src={card.image} alt={card.label} width={300} height={card.variant === 'tall' ? 240 : 196} />
              <div className="mpf-about-hero__card-gradient" aria-hidden="true" />
              <span className="mpf-about-hero__card-label">{card.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
