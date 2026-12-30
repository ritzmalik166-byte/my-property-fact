'use client';

import { useState } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import Split from '../MpfSplit';
import { CONTACT_INFO_CARDS, CONTACT_OFFICE } from '../../data/mpfContactData';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { animateImageMaskReveal, animateSectionCards } from '../../animations/scrollAnimations';
import { animateSplitHeading } from '../../animations/textAnimations';

function InfoCardIcon({ icon }) {
  if (icon === 'phone') return <Phone size={20} strokeWidth={2.1} />;
  if (icon === 'mail') return <Mail size={20} strokeWidth={2.1} />;
  return <MapPin size={20} strokeWidth={2.1} />;
}

export function ContactInfoCardsSection() {
  const sectionRef = useScrollAnimation((el) => {
    animateSectionCards(el, '.mpf-contact-info-card', 0.1, { y: 28, duration: 0.8 });
    animateSplitHeading(el, '.mpf-contact-info-card__title .split-word', {
      duration: 0.72,
      staggerAmount: 0.14,
    });
  }, []);

  return (
    <section ref={sectionRef} className="mpf-contact-info-section">
      <div className="mpf-container">
        <div className="mpf-contact-info-grid">
          {CONTACT_INFO_CARDS.map((card) => (
            <a
              key={card.id}
              href={card.href}
              className="mpf-contact-info-card"
            >
              <div className="mpf-contact-info-card__top">
                <span className="mpf-contact-info-card__icon" aria-hidden="true">
                  <InfoCardIcon icon={card.icon} />
                </span>
                <Split
                  as="h3"
                  text={card.title}
                  by="words"
                  className="mpf-contact-info-card__title"
                />
              </div>
              <p className="mpf-contact-info-card__subtitle">{card.subtitle}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ContactMapSection({ onScheduleVisit }) {
  const [mapScale, setMapScale] = useState(1);

  const sectionRef = useScrollAnimation((el) => {
    animateSectionCards(el, '.mpf-contact-map-shell, .mpf-contact-map-card', 0.12, {
      y: 28,
      duration: 0.85,
    });
    animateImageMaskReveal(el, '.mpf-contact-map-frame-wrap', {
      direction: 'bottom',
      scale: 1.03,
      duration: 0.9,
    });
    animateSplitHeading(el, '.mpf-contact-map-card__title .split-word', {
      duration: 0.72,
    });
  }, []);

  const handleZoomIn = () => setMapScale((s) => Math.min(1.24, Number((s + 0.08).toFixed(2))));
  const handleZoomOut = () => setMapScale((s) => Math.max(1, Number((s - 0.08).toFixed(2))));

  return (
    <section ref={sectionRef} className="mpf-contact-map-band" id="contact-office-map">
      <div className="mpf-container">
        <div className="mpf-contact-map-shell">
          <div className="mpf-contact-map-frame-wrap">
            <iframe
              title="My Property Fact Office Location - Ansal Corporate Park, Noida"
              src={CONTACT_OFFICE.mapEmbedBaseUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="mpf-contact-map-frame"
              style={{ transform: `scale(${mapScale})` }}
              allowFullScreen
            />
          </div>

          <div className="mpf-contact-map-card">
            <Split
              as="h3"
              text={CONTACT_OFFICE.title}
              by="words"
              className="mpf-contact-map-card__title"
            />
            <p className="mpf-contact-map-card__address">{CONTACT_OFFICE.address}</p>
            <button
              type="button"
              className="mpf-contact-map-card__cta"
              onClick={onScheduleVisit}
            >
              <span>Schedule an Office Visit</span>
              <img
                src="/figma-implementation/assets/contact/arrow-right-gold.svg"
                alt=""
                width={10}
                height={4}
                aria-hidden="true"
                className="mpf-contact-map-card__arrow"
              />
            </button>
          </div>

          <div className="mpf-contact-map-zoom" aria-label="Map zoom controls">
            <button
              type="button"
              className="mpf-contact-map-zoom__btn"
              onClick={handleZoomIn}
              aria-label="Zoom in map"
            >
              +
            </button>
            <button
              type="button"
              className="mpf-contact-map-zoom__btn"
              onClick={handleZoomOut}
              aria-label="Zoom out map"
            >
              −
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ContactInfoMapSection({ onScheduleVisit }) {
  return (
    <>
      <ContactInfoCardsSection />
      <ContactMapSection onScheduleVisit={onScheduleVisit} />
    </>
  );
}
