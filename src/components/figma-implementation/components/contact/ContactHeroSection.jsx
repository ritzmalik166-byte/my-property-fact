'use client';

import Link from 'next/link';
import Navbar from '../Navbar';
import Split from '../MpfSplit';
import { CONTACT_TRUST_ITEMS } from '../../data/mpfContactData';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { animateSectionCards, animateStaggerElements } from '../../animations/scrollAnimations';
import { animateHeadingChars, animateParagraphStagger } from '../../animations/textAnimations';

function ChevronStrip({ className }) {
  return (
    <div className={`mpf-contact-hero__chevrons ${className}`} aria-hidden="true">
      <svg
        width="136"
        height="42"
        viewBox="0 0 136 42"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mpf-contact-chevrons-svg"
      >
        {[0, 1, 2, 3, 4].map((idx) => {
          const x = 3 + idx * 28.6;
          return (
            <path
              key={idx}
              d={`M${x} 3L${x + 15.4} 20.6L${x} 38.2`}
              stroke="var(--mpf-gold)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mpf-contact-chevron-step"
              style={{ '--chevron-idx': idx }}
            />
          );
        })}
      </svg>
    </div>
  );
}

function HeroWave() {
  return (
    <img
      src="/figma-implementation/assets/contact/hero-wave.svg"
      alt=""
      width={138}
      height={14}
      aria-hidden="true"
      className="mpf-contact-hero__squiggle mpf-contact-hero-reveal"
    />
  );
}

export default function ContactHeroSection({
  onPostProperty,
  onOpenContact,
  onOpenProfile,
  savedCount = 0,
}) {
  const heroRef = useScrollAnimation((el) => {
    animateStaggerElements(el, '.mpf-contact-hero-reveal', {
      y: 22,
      duration: 0.72,
      stagger: 0.08,
      immediate: true,
    });
    animateHeadingChars(el, '.mpf-contact-hero__title-text .split-char', {
      immediate: true,
      delay: 0.08,
      duration: 0.68,
    });
    animateParagraphStagger(el, '.mpf-contact-hero__copy', {
      immediate: true,
      delay: 0.16,
      stagger: 0.09,
    });
    animateSectionCards(el, '.mpf-contact-trust__item', 0.06, {
      y: 16,
      duration: 0.66,
      immediate: true,
    });
  }, []);

  return (
    <section ref={heroRef} className="mpf-contact-hero">
      <div className="mpf-contact-hero__emerald-band">
        <Navbar
          onPostProperty={onPostProperty}
          onOpenContact={onOpenContact}
          onOpenProfile={onOpenProfile}
          savedCount={savedCount}
        />

        <div className="mpf-container mpf-contact-hero__inner">
          <ChevronStrip className="mpf-contact-hero__chevrons--left" />
          <ChevronStrip className="mpf-contact-hero__chevrons--right" />

          <div className="mpf-contact-hero__content">
            <nav
              className="mpf-contact-hero__breadcrumb mpf-contact-hero-reveal"
              aria-label="Breadcrumb"
            >
              <Link href="/mpf">Home</Link>
              <span aria-hidden="true">&gt;</span>
              <span className="mpf-contact-hero__breadcrumb-current">Contact</span>
            </nav>

            <h1 className="mpf-contact-hero__title" aria-label="Contact us">
              <span className="mpf-contact-hero__c-glyph mpf-contact-hero-reveal" aria-hidden="true">
                <img
                  src="/figma-implementation/assets/contact/contact-c-phone.svg"
                  alt=""
                  width={26}
                  height={37}
                />
              </span>
              <Split
                as="span"
                text="ontact us"
                by="chars"
                className="mpf-contact-hero__title-text"
              />
            </h1>

            <HeroWave />

            <p className="mpf-contact-hero__lead mpf-contact-hero__copy">
              Talk to a property expert
            </p>
            <p className="mpf-contact-hero__subtitle mpf-contact-hero__copy">
              Tell us what you&apos;re looking for, and we&apos;ll help you find the right property faster.
            </p>
          </div>
        </div>
      </div>

      <div className="mpf-contact-trust-wrap">
        <div className="mpf-contact-trust">
          <div className="mpf-contact-trust__items">
            {CONTACT_TRUST_ITEMS.map((item) => (
              <div key={item.id} className="mpf-contact-trust__item">
                <span
                  className="mpf-contact-trust__dot"
                  style={{ backgroundColor: item.dotColor }}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
