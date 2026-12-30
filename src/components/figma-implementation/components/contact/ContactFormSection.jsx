'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import Split from '../MpfSplit';
import LeadFormOtpStep from '@/components/LeadFormOtpStep';
import { useLeadOtp } from '@/hooks/useLeadOtp';
import { gateLeadFormOtp } from '@/lib/leadFormOtpGate';
import { leadFormOtpActiveClass } from '@/lib/leadFormOtpUi';
import { buildEnquirySubmitData, warmUpLiveLocation } from '@/lib/leadTracker';
import {
  validateLeadEmail,
  validateLeadName,
  validateLeadPhone,
} from '@/lib/leadValidation';
import { CONTACT_IMAGES, CONTACT_INTEREST_OPTIONS } from '../../data/mpfContactData';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import {
  animateImageMaskReveal,
  animateSectionCards,
  animateStaggerElements,
} from '../../animations/scrollAnimations';
import { animateSplitHeading } from '../../animations/textAnimations';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  interestedIn: 'Residential Property',
  message: '',
};

const CONTACT_FORM_ID = 'mpf-contact-enquiry-form';

export default function ContactFormSection() {
  const pathname = usePathname();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({ name: '', email: '', phone: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState(null);
  const leadOtp = useLeadOtp(formData.phone);

  useEffect(() => {
    warmUpLiveLocation();
  }, []);

  const sectionRef = useScrollAnimation((el) => {
    animateImageMaskReveal(el, '.mpf-contact-banner__bg, .mpf-contact-form-card__photo', {
      direction: 'bottom',
      scale: 1.06,
      duration: 1.05,
    });
    animateSectionCards(el, '.mpf-contact-form-card', 0.08, { y: 34, duration: 0.9 });
    animateSplitHeading(el, '.mpf-contact-split-reveal .split-word', {
      duration: 0.85,
      staggerAmount: 0.22,
    });
    animateStaggerElements(el, '.mpf-contact-field, .mpf-contact-form__submit', {
      y: 18,
      stagger: 0.055,
      duration: 0.72,
    });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (statusFeedback) setStatusFeedback(null);
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    let error = '';

    if (name === 'name') {
      error = validateLeadName(value);
    } else if (name === 'email') {
      error = validateLeadEmail(value);
    } else if (name === 'phone') {
      error = validateLeadPhone(value);
    }

    setErrors((prev) => ({
      ...prev,
      [name]: error,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;

    const nameError = validateLeadName(formData.name);
    const emailError = validateLeadEmail(formData.email);
    const phoneError = validateLeadPhone(formData.phone);

    setErrors({
      name: nameError,
      email: emailError,
      phone: phoneError,
    });

    const isFormValid =
      form.checkValidity() &&
      !nameError &&
      !emailError &&
      !phoneError &&
      formData.message.trim() !== '' &&
      formData.interestedIn.trim() !== '';

    if (!isFormValid) {
      e.stopPropagation();
      const msg = 'Please fill all fields correctly!';
      toast.error(msg);
      setStatusFeedback({ type: 'error', text: msg });
      return;
    }

    setIsSubmitting(true);
    setStatusFeedback(null);

    try {
      const otpGate = await gateLeadFormOtp(leadOtp, formData.phone);
      if (!otpGate.ok) {
        if (otpGate.tone === 'info') {
          toast.info(otpGate.message);
        } else {
          toast.error(otpGate.message);
        }
        setStatusFeedback({
          type: otpGate.tone === 'info' ? 'info' : 'error',
          text: otpGate.message,
        });
        return;
      }

      const rootOrigin =
        process.env.NEXT_PUBLIC_ROOT_URL ||
        (typeof window !== 'undefined' ? window.location.origin : '');

      const enquiryData = await buildEnquirySubmitData({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        interestedIn: formData.interestedIn,
        message: formData.interestedIn
          ? `Interested In: ${formData.interestedIn}\n\nMessage: ${formData.message}`
          : formData.message,
        pageName: 'Contact Us - Get A Quote',
        enquiryFrom: 'Contact Us Page',
        projectLink: `${rootOrigin}${pathname || '/mpf/contact'}`,
        status: 'PENDING',
        id: 0,
      });

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}enquiry/post`,
        enquiryData,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data?.isSuccess === 1) {
        if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
          window.gtag('event', 'generate_lead', {
            page_location: window.location.href,
          });
        }
        toast.success('Enquiry sent successfully');
        setStatusFeedback({
          type: 'success',
          text: 'Enquiry sent successfully! Our property advisor will contact you shortly.',
        });
        setFormData(INITIAL_FORM);
        setErrors({ name: '', email: '', phone: '' });
        leadOtp.reset();
      } else {
        const msg =
          response.data?.message || 'Failed to submit enquiry. Please try again.';
        toast.error(msg);
        setStatusFeedback({ type: 'error', text: msg });
      }
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        'An error occurred. Please try again later.';
      toast.error(msg);
      setStatusFeedback({ type: 'error', text: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section ref={sectionRef} className="mpf-contact-form-section" id="contact-form">
      <div className="mpf-container">
        <div className="mpf-contact-banner">
          <Image
            src={CONTACT_IMAGES.formBackground}
            alt=""
            aria-hidden="true"
            width={1200}
            height={896}
            sizes="100vw"
            loading="lazy"
            quality={75}
            className="mpf-contact-banner__bg"
          />
          <div className="mpf-contact-banner__scrim" aria-hidden="true" />

          <div className="mpf-contact-form-card">
            <div className="mpf-contact-form-card__visual">
              <Image
                src={CONTACT_IMAGES.formCardPhoto}
                alt="Modern residential building"
                width={896}
                height={1200}
                sizes="(max-width: 960px) 100vw, 460px"
                loading="lazy"
                quality={75}
                className="mpf-contact-form-card__photo"
              />
              <div className="mpf-contact-form-card__overlay" aria-hidden="true" />
              <h2 className="mpf-contact-form-card__caption mpf-contact-split-reveal">
                <Split text="Tell us" by="words" as="span" className="mpf-contact-caption-line" />
                <Split text="about" by="words" as="span" className="mpf-contact-caption-line" />
                <span className="mpf-contact-caption-line">
                  <Split text="the" by="words" as="span" />{' '}
                  <Split text="right" by="words" as="span" className="mpf-contact-accent" />
                </span>
                <Split text="property" by="words" as="span" className="mpf-contact-caption-line" />
              </h2>
            </div>

            <div className="mpf-contact-form-card__body">
              <p className="mpf-contact-form-card__intro mpf-contact-split-reveal">
                <Split
                  text="What you're looking for, and we'll guide you to the best options."
                  by="words"
                  as="span"
                />
              </p>

              <form
                id={CONTACT_FORM_ID}
                className={`mpf-contact-form ${leadFormOtpActiveClass(leadOtp)}`.trim()}
                onSubmit={handleSubmit}
                noValidate
              >
                <label className="mpf-contact-field" htmlFor="mpf-contact-name">
                  <span className="mpf-contact-field__label">Full Name</span>
                  <input
                    id="mpf-contact-name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="e.g. Aarav Sharma"
                    className={`mpf-contact-field__input ${errors.name ? 'is-invalid' : ''}`}
                  />
                  {errors.name ? (
                    <span className="mpf-contact-field__error">{errors.name}</span>
                  ) : null}
                </label>

                <label className="mpf-contact-field" htmlFor="mpf-contact-email">
                  <span className="mpf-contact-field__label">Email</span>
                  <input
                    id="mpf-contact-email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="you@example.com"
                    className={`mpf-contact-field__input ${errors.email ? 'is-invalid' : ''}`}
                  />
                  {errors.email ? (
                    <span className="mpf-contact-field__error">{errors.email}</span>
                  ) : null}
                </label>

                <label className="mpf-contact-field" htmlFor="mpf-contact-phone">
                  <span className="mpf-contact-field__label">Your Phone</span>
                  <input
                    id="mpf-contact-phone"
                    name="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    disabled={leadOtp.isVerified}
                    placeholder="+91 98XXX XXXXX"
                    className={`mpf-contact-field__input ${errors.phone ? 'is-invalid' : ''}`}
                  />
                  {errors.phone ? (
                    <span className="mpf-contact-field__error">{errors.phone}</span>
                  ) : null}
                </label>

                <label className="mpf-contact-field" htmlFor="mpf-contact-interest">
                  <span className="mpf-contact-field__label">Interested In</span>
                  <div className="mpf-contact-select-wrap">
                    <select
                      id="mpf-contact-interest"
                      name="interestedIn"
                      required
                      value={formData.interestedIn}
                      onChange={handleChange}
                      className="mpf-contact-field__input mpf-contact-field__select"
                    >
                      {CONTACT_INTEREST_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    <img
                      src="/figma-implementation/assets/contact/select-chevron.svg"
                      alt=""
                      width={10}
                      height={6}
                      aria-hidden="true"
                      className="mpf-contact-select-icon"
                    />
                  </div>
                </label>

                <label className="mpf-contact-field" htmlFor="mpf-contact-message">
                  <span className="mpf-contact-field__label">Message</span>
                  <textarea
                    id="mpf-contact-message"
                    name="message"
                    rows={3}
                    required
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Preferred city, budget, or project..."
                    className="mpf-contact-field__input mpf-contact-field__textarea"
                  />
                </label>

                <LeadFormOtpStep
                  phone={formData.phone}
                  leadOtp={leadOtp}
                  className="mpf-contact-otp-step"
                  inputClassName="mpf-contact-field__input"
                  autoSubmitFormId={CONTACT_FORM_ID}
                />

                {statusFeedback ? (
                  <div
                    className={`mpf-contact-form__feedback is-${statusFeedback.type}`}
                    role="status"
                  >
                    {statusFeedback.type === 'success' ? (
                      <CheckCircle2 size={18} aria-hidden="true" />
                    ) : (
                      <AlertCircle size={18} aria-hidden="true" />
                    )}
                    <span>{statusFeedback.text}</span>
                  </div>
                ) : null}

                <button
                  type="submit"
                  className="mpf-contact-form__submit"
                  disabled={isSubmitting || leadOtp.verifying}
                >
                  {isSubmitting ? 'Sending...' : 'Send Enquiry'}
                </button>
              </form>
            </div>
          </div>

          <h2 className="mpf-contact-banner__heading mpf-contact-split-reveal">
            <Split text="Let's find" by="words" as="span" />{' '}
            <Split text="your perfect" by="words" as="span" className="mpf-contact-accent" />{' '}
            <Split text="home" by="words" as="span" />
          </h2>
        </div>
      </div>
    </section>
  );
}
