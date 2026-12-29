'use client';

import Image from 'next/image';
import Link from 'next/link';
import Navbar from '../Navbar';
import { ABOUT_HERO_CARDS, aboutAsset } from '../../data/mpfAboutData';
import { gsap } from '../../animations/mpfGsap';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';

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
    const breadcrumb = el.querySelector('.mpf-about-hero__breadcrumb');
    const headingRow = el.querySelector('.mpf-about-hero__heading-row');
    const leftLine = el.querySelector('.mpf-about-hero__gold-line--left');
    const rightLine = el.querySelector('.mpf-about-hero__gold-line--right');
    const title = el.querySelector('.mpf-about-hero__title');
    const subtitle = el.querySelector('.mpf-about-hero__subtitle');
    const cards = el.querySelectorAll('.mpf-about-hero__card');

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: {
        trigger: headingRow || el,
        start: 'top 95%',
        once: true,
      },
    });

    if (breadcrumb) {
      tl.fromTo(
        breadcrumb,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, clearProps: 'transform,opacity' },
        0
      );
    }

    if (leftLine) {
      tl.fromTo(
        leftLine,
        { scaleX: 0, opacity: 0 },
        {
          scaleX: 1,
          opacity: 1,
          duration: 1.65,
          ease: 'power2.inOut',
          transformOrigin: 'right center',
          clearProps: 'transform,opacity',
        },
        0.14
      );
    }

    if (rightLine) {
      tl.fromTo(
        rightLine,
        { scaleX: 0, opacity: 0 },
        {
          scaleX: 1,
          opacity: 1,
          duration: 1.65,
          ease: 'power2.inOut',
          transformOrigin: 'left center',
          clearProps: 'transform,opacity',
        },
        0.14
      );
    }

    if (title) {
      tl.fromTo(
        title,
        { yPercent: 105, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.9, clearProps: 'transform,opacity' },
        0.12
      );
    }

    if (subtitle) {
      tl.fromTo(
        subtitle,
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, clearProps: 'transform,opacity' },
        0.32
      );
    }

    if (cards.length) {
      tl.fromTo(
        cards,
        { y: 36, scale: 0.96, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.8,
          stagger: 0.1,
          clearProps: 'transform,opacity',
        },
        0.36
      );
    }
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
              className="mpf-about-hero__gold-line mpf-about-hero__gold-line--left"
            />
            <span className="mpf-about-hero__title-clip">
              <h1 className="mpf-about-hero__title">About Us</h1>
            </span>
            <img
              src={aboutAsset('hero-gold-line.svg')}
              alt=""
              width={187}
              height={2}
              aria-hidden="true"
              className="mpf-about-hero__gold-line mpf-about-hero__gold-line--right"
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
              <Image
                src={card.image}
                alt={card.label}
                width={300}
                height={card.variant === 'tall' ? 240 : 196}
                sizes="(max-width: 640px) 50vw, 300px"
                priority
                quality={75}
              />
              <div className="mpf-about-hero__card-gradient" aria-hidden="true" />
              <span className="mpf-about-hero__card-label">{card.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
