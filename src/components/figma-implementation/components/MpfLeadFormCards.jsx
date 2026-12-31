'use client';

import {
  ArrowRight,
  Building2,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  User,
  X,
} from 'lucide-react';

/**
 * Compact My Property Fact house-and-growth emblem matching the Figma portal & enquiry badges.
 */
export function MpfBrandMark({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="mpf-brand-mark"
    >
      <path
        d="M3 11.2 12 3.5l9 7.7"
        stroke="var(--mpf-emerald-700)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 19.5v-5.2M12 19.5v-8.4M16.5 19.5v-6.2"
        stroke="var(--mpf-emerald-600)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="8.2" r="1.45" fill="var(--mpf-gold-step)" />
      <circle cx="7.5" cy="11.8" r="1.15" fill="var(--mpf-emerald-700)" />
      <circle cx="16.5" cy="10.8" r="1.15" fill="var(--mpf-gold-portal)" />
    </svg>
  );
}

/**
 * Figma 2374:4557 — Property Enquiry Card.
 * Presentation-only shell so callers retain their exact submission, OTP, and tracking handlers.
 */
export function MpfPropertyEnquiryCard({
  projectName = '',
  eyebrow = 'PROJECT ENQUIRY',
  title = 'Enquire About This Property',
  form = {},
  errors = {},
  validated = false,
  onFieldChange,
  onFieldBlur,
  onSubmit,
  onClose,
  isSubmitting = false,
  submitDisabled = false,
  submitLabel = 'Request a Callback',
  submittingLabel = 'Submitting...',
  formRef,
  otpSlot = null,
  hideFooterHelper = false,
  lockPhone = false,
  showLocationField = true,
  statusBanner = null,
}) {
  const phoneInvalid = Boolean(errors.phone || (validated && !String(form.phone || '').trim()));
  const nameInvalid = Boolean(errors.name || (validated && !String(form.name || '').trim()));
  const emailInvalid = Boolean(errors.email || (validated && !String(form.email || '').trim()));

  return (
    <div className="mpf-enq-card">
      <div className="mpf-enq-card__header">
        <div className="mpf-enq-card__grid-bg" aria-hidden="true" />
        <div className="mpf-enq-card__top-row">
          <div className="mpf-enq-card__brand-pill">
            <span className="mpf-enq-card__brand-icon">
              <MpfBrandMark size={18} />
            </span>
            <span className="mpf-enq-card__eyebrow">{eyebrow}</span>
          </div>
          <button
            type="button"
            className="mpf-enq-card__close"
            onClick={onClose}
            aria-label="Close property enquiry dialog"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mpf-enq-card__title-row">
          <h3 className="mpf-enq-card__title">{title}</h3>
          {projectName ? (
            <span className="mpf-enq-card__project-pill" title={projectName}>
              <Building2 size={14} aria-hidden="true" />
              <span>{projectName}</span>
            </span>
          ) : null}
        </div>
      </div>

      <form ref={formRef} noValidate onSubmit={onSubmit} className="mpf-enq-card__form">
        <div className="mpf-enq-card__body">
          <div className="mpf-enq-card__row">
            <div className="mpf-enq-field-wrap">
              <label
                className={`mpf-enq-field${phoneInvalid ? ' is-invalid' : ''}${lockPhone ? ' is-locked' : ''}`}
              >
                <span className="mpf-enq-field__icon" aria-hidden="true">
                  <Phone size={16} />
                </span>
                <input
                  className="mpf-enq-field__input"
                  type="tel"
                  name="phone"
                  placeholder="Phone Number"
                  aria-label="Phone Number"
                  aria-invalid={phoneInvalid}
                  value={form.phone || ''}
                  onChange={onFieldChange}
                  onBlur={onFieldBlur}
                  disabled={lockPhone}
                  required
                />
              </label>
              {phoneInvalid ? (
                <p className="mpf-form-error-text">
                  {errors.phone || 'Please provide a valid phone number.'}
                </p>
              ) : null}
            </div>

            <div className="mpf-enq-field-wrap">
              <label className={`mpf-enq-field${nameInvalid ? ' is-invalid' : ''}`}>
                <span className="mpf-enq-field__icon" aria-hidden="true">
                  <User size={16} />
                </span>
                <input
                  className="mpf-enq-field__input"
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  aria-label="Full Name"
                  aria-invalid={nameInvalid}
                  value={form.name || ''}
                  onChange={onFieldChange}
                  onBlur={onFieldBlur}
                  required
                />
              </label>
              {nameInvalid ? (
                <p className="mpf-form-error-text">
                  {errors.name || 'Please provide a valid name.'}
                </p>
              ) : null}
            </div>
          </div>

          <div className={`mpf-enq-card__row${showLocationField ? '' : ' is-single'}`}>
            <div className="mpf-enq-field-wrap">
              <label className={`mpf-enq-field${emailInvalid ? ' is-invalid' : ''}`}>
                <span className="mpf-enq-field__icon" aria-hidden="true">
                  <Mail size={16} />
                </span>
                <input
                  className="mpf-enq-field__input"
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  aria-label="Email Address"
                  aria-invalid={emailInvalid}
                  value={form.email || ''}
                  onChange={onFieldChange}
                  onBlur={onFieldBlur}
                  required
                />
              </label>
              {emailInvalid ? (
                <p className="mpf-form-error-text">
                  {errors.email || 'Please provide a valid email.'}
                </p>
              ) : null}
            </div>

            {showLocationField ? (
              <div className="mpf-enq-field-wrap">
                <label className="mpf-enq-field">
                  <span className="mpf-enq-field__icon" aria-hidden="true">
                    <MapPin size={16} />
                  </span>
                  <input
                    className="mpf-enq-field__input"
                    type="text"
                    name="userLocation"
                    placeholder="Your location (optional)"
                    aria-label="Your location (optional)"
                    value={form.userLocation || ''}
                    onChange={onFieldChange}
                    autoComplete="street-address"
                  />
                </label>
              </div>
            ) : null}
          </div>

          <label className="mpf-enq-field mpf-enq-field--textarea">
            <span className="mpf-enq-field__icon mpf-enq-field__icon--top" aria-hidden="true">
              <MessageSquare size={16} />
            </span>
            <textarea
              className="mpf-enq-field__textarea"
              rows={2}
              name="message"
              placeholder="Message (optional)"
              aria-label="Message (optional)"
              value={form.message || ''}
              onChange={onFieldChange}
            />
          </label>

          {otpSlot}
          {statusBanner}
        </div>

        <div className={`mpf-enq-card__footer${hideFooterHelper ? ' is-compact' : ''}`}>
          {!hideFooterHelper ? (
            <div className="mpf-enq-card__helper">
              <span className="mpf-enq-card__helper-dot" aria-hidden="true" />
              <span>Ready to help — we usually respond within one business day.</span>
            </div>
          ) : (
            <div />
          )}

          <button
            type="submit"
            className="mpf-enq-card__submit"
            disabled={isSubmitting || submitDisabled}
          >
            <span>{isSubmitting ? submittingLabel : submitLabel}</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
}

/**
 * Figma 2375:4637 — Talk to an Expert / Get Expert Property Advice Split Card.
 */
export function MpfExpertAdviceCard({
  title = 'Get Expert\nProperty Advice',
  subtitle = 'Share your contact details for an unbiased advisor callback.',
  form = {},
  errors = {},
  validated = false,
  onFieldChange,
  onFieldBlur,
  onSubmit,
  onClose,
  isSubmitting = false,
  submitLabel = 'Request Advisor Callback',
  submittingLabel = 'Sending...',
  showMessageField = true,
  messageLabel = 'Preferred Location or Project',
  messagePlaceholder = 'Preferred Location or Project (optional)',
  statusBanner = null,
}) {
  const nameInvalid = Boolean(errors.name || (validated && !String(form.name || '').trim()));
  const emailInvalid = Boolean(errors.email || (validated && !String(form.email || '').trim()));
  const phoneInvalid = Boolean(errors.phone || (validated && !String(form.phone || '').trim()));

  const headingLines = String(title || 'Get Expert\nProperty Advice').split('\n');

  return (
    <div className="mpf-expert-card">
      <aside className="mpf-expert-card__aside">
        <div className="mpf-expert-card__aside-top">
          <div className="mpf-expert-card__emblem" aria-hidden="true">
            <MessageCircle size={22} strokeWidth={2} />
          </div>
          <button
            type="button"
            className="mpf-expert-card__close mpf-expert-card__close--mobile"
            onClick={onClose}
            aria-label="Close advisor dialog"
          >
            <X size={15} />
          </button>
        </div>

        <div className="mpf-expert-card__intro">
          <h3 className="mpf-expert-card__title">
            {headingLines.map((line, idx) => (
              <span key={idx} className="mpf-expert-card__title-line">
                {line}
              </span>
            ))}
          </h3>
          <p className="mpf-expert-card__subtitle">{subtitle}</p>
        </div>
      </aside>

      <div className="mpf-expert-card__surface">
        <form noValidate onSubmit={onSubmit} className="mpf-expert-card__form">
          <div className="mpf-expert-card__label-row">
            <label htmlFor="mpf-expert-name" className="mpf-expert-card__label">
              Name
            </label>
            <button
              type="button"
              className="mpf-expert-card__close mpf-expert-card__close--desktop"
              onClick={onClose}
              aria-label="Close advisor dialog"
            >
              <X size={15} />
            </button>
          </div>
          <div className="mpf-expert-card__field-group">
            <div className={`mpf-enq-field${nameInvalid ? ' is-invalid' : ''}`}>
              <span className="mpf-enq-field__icon" aria-hidden="true">
                <User size={16} />
              </span>
              <input
                id="mpf-expert-name"
                className="mpf-enq-field__input"
                type="text"
                name="name"
                placeholder="Enter name"
                aria-invalid={nameInvalid}
                value={form.name || ''}
                onChange={onFieldChange}
                onBlur={onFieldBlur}
                required
              />
            </div>
            {nameInvalid ? (
              <p className="mpf-form-error-text">
                {errors.name || 'Please provide a valid name.'}
              </p>
            ) : null}
          </div>

          <div className="mpf-expert-card__field-group">
            <label htmlFor="mpf-expert-email" className="mpf-expert-card__label">
              Email
            </label>
            <div className={`mpf-enq-field${emailInvalid ? ' is-invalid' : ''}`}>
              <span className="mpf-enq-field__icon" aria-hidden="true">
                <Mail size={16} />
              </span>
              <input
                id="mpf-expert-email"
                className="mpf-enq-field__input"
                type="email"
                name="email"
                placeholder="Enter email"
                aria-invalid={emailInvalid}
                value={form.email || ''}
                onChange={onFieldChange}
                onBlur={onFieldBlur}
                required
              />
            </div>
            {emailInvalid ? (
              <p className="mpf-form-error-text">
                {errors.email || 'Please provide a valid email.'}
              </p>
            ) : null}
          </div>

          <div className="mpf-expert-card__field-group">
            <label htmlFor="mpf-expert-phone" className="mpf-expert-card__label">
              Mobile Number
            </label>
            <div className={`mpf-enq-field${phoneInvalid ? ' is-invalid' : ''}`}>
              <span className="mpf-enq-field__icon" aria-hidden="true">
                <Phone size={16} />
              </span>
              <input
                id="mpf-expert-phone"
                className="mpf-enq-field__input"
                type="tel"
                name="phone"
                placeholder="Enter phone number"
                aria-invalid={phoneInvalid}
                value={form.phone || ''}
                onChange={onFieldChange}
                onBlur={onFieldBlur}
                required
              />
            </div>
            {phoneInvalid ? (
              <p className="mpf-form-error-text">
                {errors.phone || 'Please provide a valid phone number.'}
              </p>
            ) : null}
          </div>

          {showMessageField ? (
            <div className="mpf-expert-card__field-group">
              <label htmlFor="mpf-expert-message" className="mpf-expert-card__label">
                {messageLabel}
              </label>
              <div className="mpf-enq-field">
                <span className="mpf-enq-field__icon" aria-hidden="true">
                  <MapPin size={16} />
                </span>
                <input
                  id="mpf-expert-message"
                  className="mpf-enq-field__input"
                  type="text"
                  name="message"
                  placeholder={messagePlaceholder}
                  value={form.message || ''}
                  onChange={onFieldChange}
                />
              </div>
            </div>
          ) : null}

          {statusBanner}

          <div className="mpf-expert-card__cta-wrap">
            <button
              type="submit"
              className="mpf-expert-card__submit"
              disabled={isSubmitting}
            >
              <span>{isSubmitting ? submittingLabel : submitLabel}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
