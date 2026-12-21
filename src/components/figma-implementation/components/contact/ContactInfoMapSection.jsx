'use client';

import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { CONTACT_INFO_CARDS, CONTACT_OFFICE } from '../../data/mpfContactData';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { animateSectionCards } from '../../animations/scrollAnimations';

function CardIcon({ icon }) {
  if (icon === 'phone') return <Phone size={20} strokeWidth={2.2} />;
  if (icon === 'mail') return <Mail size={20} strokeWidth={2.2} />;
  return <MapPin size={20} strokeWidth={2.2} />;
}

export default function ContactInfoMapSection({ onScheduleVisit }) {
  const sectionRef = useScrollAnimation((el) => {
    animateSectionCards(el, '.mpf-contact-info-card, .mpf-contact-map-shell', 0.08);
  }, []);

  return (
    <section ref={sectionRef} className="mpf-contact-info-section">
      <div className="mpf-container">
        <div className="mpf-contact-info-grid">
          {CONTACT_INFO_CARDS.map((card) => {
            const isDark = card.variant === 'dark';
            return (
              <a
                key={card.id}
                href={card.href}
                className={`mpf-contact-info-card ${isDark ? 'mpf-contact-info-card--dark' : 'mpf-contact-info-card--light'}`}
              >
                <div className="mpf-contact-info-card__top">
                  <span className="mpf-contact-info-card__icon" aria-hidden="true">
                    <CardIcon icon={card.icon} />
                  </span>
                  <h3 className="mpf-contact-info-card__title">{card.title}</h3>
                </div>
                <p className="mpf-contact-info-card__subtitle">{card.subtitle}</p>
              </a>
            );
          })}
        </div>
      </div>

      <div className="mpf-contact-map-band" id="contact-office-map">
        <div className="mpf-container">
          <div className="mpf-contact-map-shell">
            <iframe
              title="My Property Fact Office Location - Ansal Corporate Park, Noida"
              src={CONTACT_OFFICE.mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="mpf-contact-map-frame"
              allowFullScreen
            />

            <div className="mpf-contact-map-card">
              <h3 className="mpf-contact-map-card__title">{CONTACT_OFFICE.title}</h3>
              <p className="mpf-contact-map-card__address">{CONTACT_OFFICE.address}</p>
              <button
                type="button"
                className="mpf-contact-map-card__cta"
                onClick={onScheduleVisit}
              >
                <span>Schedule an Office Visit</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
