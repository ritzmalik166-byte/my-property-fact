'use client';

import { useState } from 'react';
import { CheckCircle2, ChevronDown } from 'lucide-react';
import { getSafeOptimizedImageProps } from '@/lib/optimizedImage';
import { CONTACT_IMAGES, CONTACT_INTEREST_OPTIONS } from '../../data/mpfContactData';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { animateSectionCards } from '../../animations/scrollAnimations';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  interest: CONTACT_INTEREST_OPTIONS[0],
  message: '',
};

export default function ContactFormSection() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitted, setSubmitted] = useState(false);

  const sectionRef = useScrollAnimation((el) => {
    animateSectionCards(el, '.mpf-contact-form-card, .mpf-contact-banner__heading', 0.1);
  }, []);

  const handleChange = (field) => (event) => {
    if (submitted) setSubmitted(false);
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    setForm(INITIAL_FORM);
  };

  return (
    <section ref={sectionRef} className="mpf-contact-form-section" id="contact-form">
      <div className="mpf-container">
        <div className="mpf-contact-banner">
          <img
            {...getSafeOptimizedImageProps({
              src: CONTACT_IMAGES.formBackground,
              alt: '',
              width: 1440,
              height: 680,
              sizes: '100vw',
              quality: 70,
            })}
            alt=""
            aria-hidden="true"
            className="mpf-contact-banner__bg"
            loading="lazy"
            decoding="async"
          />
          <div className="mpf-contact-banner__scrim" aria-hidden="true" />

          <div className="mpf-contact-form-card">
            <div className="mpf-contact-form-card__visual">
              <img
                {...getSafeOptimizedImageProps({
                  src: CONTACT_IMAGES.formCardPhoto,
                  alt: 'Modern residential building',
                  width: 600,
                  height: 640,
                  sizes: '(max-width: 960px) 100vw, 480px',
                  quality: 75,
                })}
                className="mpf-contact-form-card__photo"
                loading="lazy"
                decoding="async"
              />
              <div className="mpf-contact-form-card__overlay" aria-hidden="true" />
              <div className="mpf-contact-form-card__caption">
                Tell us
                <br />
                about
                <br />
                the <span className="mpf-contact-accent">right</span>
                <br />
                property
              </div>
            </div>

            <div className="mpf-contact-form-card__body">
              <p className="mpf-contact-form-card__intro">
                What you&apos;re looking for, and we&apos;ll guide you to the best options.
              </p>

              <form className="mpf-contact-form" onSubmit={handleSubmit}>
                <label className="mpf-contact-field">
                  <span className="mpf-contact-field__label">Full Name</span>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={handleChange('fullName')}
                    placeholder="e.g. Aarav Sharma"
                    className="mpf-contact-field__input"
                  />
                </label>

                <label className="mpf-contact-field">
                  <span className="mpf-contact-field__label">Email</span>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange('email')}
                    placeholder="you@example.com"
                    className="mpf-contact-field__input"
                  />
                </label>

                <label className="mpf-contact-field">
                  <span className="mpf-contact-field__label">Your Phone</span>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={handleChange('phone')}
                    placeholder="+91 98XXX XXXXX"
                    className="mpf-contact-field__input"
                  />
                </label>

                <label className="mpf-contact-field">
                  <span className="mpf-contact-field__label">Interested in</span>
                  <div className="mpf-contact-select-wrap">
                    <select
                      value={form.interest}
                      onChange={handleChange('interest')}
                      className="mpf-contact-field__input mpf-contact-field__select"
                    >
                      {CONTACT_INTEREST_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={18} className="mpf-contact-select-icon" aria-hidden="true" />
                  </div>
                </label>

                <label className="mpf-contact-field">
                  <span className="mpf-contact-field__label">Message</span>
                  <textarea
                    rows={3}
                    value={form.message}
                    onChange={handleChange('message')}
                    placeholder="Preferred city, budget, or project..."
                    className="mpf-contact-field__input mpf-contact-field__textarea"
                  />
                </label>

                {submitted && (
                  <div className="mpf-contact-form__success" role="status">
                    <CheckCircle2 size={18} aria-hidden="true" />
                    <span>Thanks! Our property advisor will reach out to you shortly.</span>
                  </div>
                )}

                <button type="submit" className="mpf-contact-form__submit">
                  Send Enquiry
                </button>
              </form>
            </div>
          </div>

          <h2 className="mpf-contact-banner__heading">
            Let&apos;s find <span className="mpf-contact-accent">your perfect</span> home
          </h2>
        </div>
      </div>
    </section>
  );
}
