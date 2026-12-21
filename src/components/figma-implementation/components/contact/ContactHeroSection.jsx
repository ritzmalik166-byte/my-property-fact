'use client';

import Link from 'next/link';
import { Phone } from 'lucide-react';
import Navbar from '../Navbar';
import { CONTACT_TRUST_ITEMS } from '../../data/mpfContactData';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../../animations/scrollAnimations';

function ChevronStrip({ className }) {
  return (
    <div className={`mpf-contact-hero__chevrons ${className}`} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((idx) => (
        <svg
          key={idx}
          width="16"
          height="24"
          viewBox="0 0 16 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M3 3L12 12L3 21"
            stroke="#e8a90f"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </div>
  );
}

export default function ContactHeroSection({
  onPostProperty,
  onOpenContact,
  onOpenProfile,
  savedCount = 0,
}) {
  const heroRef = useScrollAnimation((el) => {
    animateSectionHeader(el, '.mpf-contact-hero-anim');
    animateSectionCards(el, '.mpf-contact-trust__item', 0.06);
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
            <nav className="mpf-contact-hero__breadcrumb mpf-contact-hero-anim" aria-label="Breadcrumb">
              <Link href="/mpf">Home</Link>
              <span aria-hidden="true">&gt;</span>
              <span className="mpf-contact-hero__breadcrumb-current">Contact</span>
            </nav>

            <h1 className="mpf-contact-hero__title mpf-contact-hero-anim">
              <span className="mpf-contact-hero__phone-icon" aria-hidden="true">
                <Phone size={28} strokeWidth={2.4} fill="#e8a90f" color="#e8a90f" />
              </span>
              <span>Contact us</span>
            </h1>

            <svg
              className="mpf-contact-hero__squiggle mpf-contact-hero-anim"
              width="148"
              height="14"
              viewBox="0 0 148 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M2 8.5C12 1.5 22 1.5 32 8.5C42 15.5 52 1.5 62 8.5C72 15.5 82 1.5 92 8.5C102 15.5 112 1.5 122 8.5C132 15.5 140 1.5 146 6.5"
                stroke="#e8a90f"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>

            <p className="mpf-contact-hero__lead mpf-contact-hero-anim">
              Talk to a property expert
            </p>
            <p className="mpf-contact-hero__subtitle mpf-contact-hero-anim">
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
