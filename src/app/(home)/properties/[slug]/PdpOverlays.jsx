"use client";

import { useEffect } from "react";
import Link from "next/link";

export function PdpEnquiryModal({
  open,
  onClose,
  isBroker,
  contactForm,
  onFormChange,
  onSubmit,
  submitting,
  submitSuccess,
  submitError,
  onClearError,
  initialMode = "contact",
  contactNumber = "",
}) {
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const heading =
    initialMode === "phone"
      ? `View ${isBroker ? "Broker" : "Owner"} Number`
      : `Contact ${isBroker ? "Broker" : "Owner"}`;

  return (
    <div
      className="pdpv2-modal-backdrop pdpv2-modal-backdrop--enquiry"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="pdpv2-enquiry-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdpv2-enquiry-title"
      >
        <div className="pdpv2-enquiry-dialog__head">
          <h2 id="pdpv2-enquiry-title">{heading}</h2>
          <button
            type="button"
            className="pdpv2-modal-close pdpv2-modal-close--soft"
            onClick={onClose}
            aria-label="Close enquiry modal"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/pdp-icons/close-dark.svg" alt="" width={20} height={20} />
          </button>
        </div>

        <p className="pdpv2-enquiry-dialog__sub">
          {isBroker
            ? "Share your details and the broker will call you back."
            : "Share your details and the owner will connect with you shortly."}
        </p>

        {submitSuccess ? (
          <div className="pdpv2-enquiry-success" role="status">
            <div className="pdpv2-enquiry-success__badge" aria-hidden="true">
              ✓
            </div>
            <h3>Thank you!</h3>
            <p>
              Your enquiry has been sent. The {isBroker ? "broker" : "owner"} will contact you soon.
            </p>
            {contactNumber ? (
              <p className="pdpv2-enquiry-success__phone">
                Contact: <strong>{contactNumber}</strong>
              </p>
            ) : null}
          </div>
        ) : (
          <form className="pdpv2-enquiry-form" onSubmit={onSubmit}>
            {submitError ? (
              <div className="pdpv2-enquiry-error" role="alert">
                <span>{submitError}</span>
                <button
                  type="button"
                  onClick={onClearError}
                  aria-label="Dismiss error"
                >
                  ×
                </button>
              </div>
            ) : null}

            <label className="pdpv2-field">
              <span>Full name</span>
              <input
                type="text"
                name="name"
                value={contactForm.name}
                onChange={onFormChange}
                required
                placeholder="Enter your name"
              />
            </label>

            <label className="pdpv2-field">
              <span>Phone number</span>
              <input
                type="tel"
                name="phone"
                value={contactForm.phone}
                onChange={onFormChange}
                required
                placeholder="Enter your mobile number"
              />
            </label>

            <label className="pdpv2-field">
              <span>Email (optional)</span>
              <input
                type="email"
                name="email"
                value={contactForm.email}
                onChange={onFormChange}
                placeholder="Enter your email"
              />
            </label>

            <label className="pdpv2-field">
              <span>Message (optional)</span>
              <textarea
                rows={2}
                name="message"
                value={contactForm.message}
                onChange={onFormChange}
                placeholder="Any specific questions or preferred visit time"
              />
            </label>

            <button
              type="submit"
              className="pdpv2-btn pdpv2-btn--forest pdpv2-btn--full"
              disabled={submitting}
            >
              {submitting ? "Sending..." : "Send enquiry"}
            </button>

            <p className="pdpv2-enquiry-legal">
              By sending this you agree to our{" "}
              <Link href="/privacy-policy" target="_blank" rel="noopener noreferrer">
                Privacy Policy
              </Link>
              .
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

export function PdpGalleryModal({
  open,
  onClose,
  images,
  activeIndex,
  onSelectIndex,
  mediaTab,
  onChangeMediaTab,
  propertyTitle,
  virtualTourUrl,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (mediaTab === "photos" && images.length > 1) {
        if (e.key === "ArrowLeft") {
          onSelectIndex((activeIndex - 1 + images.length) % images.length);
        } else if (e.key === "ArrowRight") {
          onSelectIndex((activeIndex + 1) % images.length);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, mediaTab, images.length, activeIndex, onSelectIndex]);

  if (!open) return null;

  const videoCount = virtualTourUrl ? 1 : 0;
  const activeSrc = images[activeIndex] || images[0];

  return (
    <div
      className="pdpv2-modal-backdrop pdpv2-modal-backdrop--gallery"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="pdpv2-gallery-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={`${propertyTitle || "Property"} media gallery`}
      >
        <div className="pdpv2-gallery-dialog__head">
          <div className="pdpv2-gallery-tabs" role="tablist" aria-label="Media types">
            <button
              type="button"
              role="tab"
              aria-selected={mediaTab === "photos"}
              className={`pdpv2-gallery-tab${mediaTab === "photos" ? " is-selected" : ""}`}
              onClick={() => onChangeMediaTab("photos")}
            >
              <span>Photos</span>
              <span className="pdpv2-gallery-tab__count">{images.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mediaTab === "videos"}
              className={`pdpv2-gallery-tab${mediaTab === "videos" ? " is-selected" : ""}`}
              onClick={() => onChangeMediaTab("videos")}
            >
              <span>Videos</span>
              <span className="pdpv2-gallery-tab__count">{videoCount}</span>
            </button>
          </div>

          <button
            type="button"
            className="pdpv2-modal-close pdpv2-modal-close--white"
            onClick={onClose}
            aria-label="Close gallery"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/pdp-icons/close-dark.svg" alt="" width={20} height={20} />
          </button>
        </div>

        {mediaTab === "photos" ? (
          <>
            <div className="pdpv2-gallery-stage">
              {activeSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeSrc}
                  alt={`${propertyTitle || "Property"} view ${activeIndex + 1}`}
                  className="pdpv2-gallery-stage__img"
                />
              ) : (
                <p className="pdpv2-gallery-empty-text">No photos available for this property</p>
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    className="pdpv2-gallery-arrow pdpv2-gallery-arrow--prev"
                    onClick={() =>
                      onSelectIndex((activeIndex - 1 + images.length) % images.length)
                    }
                    aria-label="Previous photo"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/pdp-icons/chevron-left-dark.svg"
                      alt=""
                      width={20}
                      height={20}
                    />
                  </button>
                  <button
                    type="button"
                    className="pdpv2-gallery-arrow pdpv2-gallery-arrow--next"
                    onClick={() => onSelectIndex((activeIndex + 1) % images.length)}
                    aria-label="Next photo"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/pdp-icons/chevron-right-dark.svg"
                      alt=""
                      width={20}
                      height={20}
                    />
                  </button>
                </>
              )}
            </div>

            {images.length > 0 && (
              <>
                <p className="pdpv2-gallery-caption">
                  View {activeIndex + 1} of {images.length}
                  {propertyTitle ? `: ${propertyTitle}` : ""}
                </p>

                <div className="pdpv2-gallery-thumbs" role="list" aria-label="Property image thumbnails">
                  {images.map((src, idx) => (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      className={`pdpv2-gallery-thumb${idx === activeIndex ? " is-active" : ""}`}
                      onClick={() => onSelectIndex(idx)}
                      aria-label={`Select photo ${idx + 1}`}
                      aria-current={idx === activeIndex ? "true" : undefined}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={`${propertyTitle || "Property"} thumbnail ${idx + 1}`}
                        loading="lazy"
                      />
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="pdpv2-gallery-stage pdpv2-gallery-stage--videos">
            {virtualTourUrl ? (
              <div className="pdpv2-gallery-video-cta">
                <p className="pdpv2-gallery-empty-text">Virtual Tour available for this property</p>
                <a
                  href={virtualTourUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pdpv2-btn pdpv2-btn--gold"
                >
                  Open Virtual Tour
                </a>
              </div>
            ) : (
              <p className="pdpv2-gallery-empty-text">No videos for this property yet</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
