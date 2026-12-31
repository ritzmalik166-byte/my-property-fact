'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import axios from 'axios';
import { toast } from 'react-toastify';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { MpfModalWrapper } from './MpfMotion';
import { MpfPriceText } from './PropertyCard';
import MpfRangeSlider from './MpfRangeSlider';
import LeadFormSplitLayout from '@/components/LeadFormSplitLayout';
import LeadFormOtpStep from '@/components/LeadFormOtpStep';
import { useLeadOtp } from '@/hooks/useLeadOtp';
import { gateLeadFormOtp } from '@/lib/leadFormOtpGate';
import {
  leadFormOtpActiveClass,
  leadFormSplitOtpActiveClass,
} from '@/lib/leadFormOtpUi';
import { buildEnquirySubmitData, warmUpLiveLocation } from '@/lib/leadTracker';
import {
  validateLeadEmail,
  validateLeadName,
  validateLeadPhone,
} from '@/lib/leadValidation';
import { getLeadFormHeroAlt, getLeadFormHeroImage } from '@/lib/leadFormImages';
import { CITIES, asset } from '../data/mpfData';
import { normalizeMediaUrl } from '../data/mpfLiveAdapters';
import '@/components/leadFormSplitLayout.css';

function buildEnquiryProjectLink(project, pathname) {
  const base = String(process.env.NEXT_PUBLIC_UI_URL || '').replace(/\/$/, '');
  const slug = String(project?.slugURL || project?.slugUrl || project?.slug || '')
    .trim()
    .replace(/^\/+/, '');
  if (slug) {
    return `${base}/${slug}`;
  }
  return `${base}${pathname || ''}`;
}

export default function InteractiveModals({
  modalState,
  onClose,
  allProperties,
  comparedIds,
  onToggleCompare,
  savedIds,
}) {
  const pathname = usePathname();
  const [loanAmount, setLoanAmount] = useState(12000000);
  const [rate, setRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);
  const [submittedNotice, setSubmittedNotice] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [leadForm, setLeadForm] = useState({ name: '', email: '', phone: '', message: '' });

  // Official property enquiry split-modal state (matching CommonPopUpform)
  const [enquiryForm, setEnquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    userLocation: '',
  });
  const [enquiryErrors, setEnquiryErrors] = useState({ name: '', email: '', phone: '' });
  const [enquiryValidated, setEnquiryValidated] = useState(false);
  const [enquiryLoading, setEnquiryLoading] = useState(false);
  const enquiryFormRef = useRef(null);
  const leadOtp = useLeadOtp(enquiryForm.phone);

  const [chatInput, setChatInput] = useState('');
  const [chatLog, setChatLog] = useState([
    {
      sender: 'bot',
      text: 'Hello! Ask me about RERA-verified projects in Noida, Greater Noida, Dwarka, or Gurugram.',
    },
  ]);
  const [videoIdx, setVideoIdx] = useState(0);

  const isEnquiryModal = Boolean(
    modalState &&
      (modalState.type === 'property' || modalState.type === 'enquiry') &&
      modalState.property
  );

  useEffect(() => {
    if (modalState?.type === 'video') {
      setVideoIdx(Number.isInteger(modalState.video?.playlistIndex) ? modalState.video.playlistIndex : 0);
    }
    if (isEnquiryModal) {
      warmUpLiveLocation();
      setEnquiryForm({ name: '', email: '', phone: '', message: '', userLocation: '' });
      setEnquiryErrors({ name: '', email: '', phone: '' });
      setEnquiryValidated(false);
      setEnquiryLoading(false);
      leadOtp.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalState]);

  if (!modalState) return null;

  const isVideoModal = modalState.type === 'video' && Boolean(modalState.video);
  const videoPlaylist = Array.isArray(modalState.video?.playlist) && modalState.video.playlist.length
    ? modalState.video.playlist
    : modalState.video
      ? [modalState.video]
      : [];
  const activeVideo = isVideoModal ? videoPlaylist[videoIdx] || modalState.video : null;
  const isLandscapeVideo =
    Boolean(activeVideo?.isLandscape) ||
    (Boolean(activeVideo?.embedUrl) &&
      !/shorts|instagram\.com\/reel/i.test(activeVideo.embedUrl));

  // EMI calculation helper
  const monthlyRate = rate / 12 / 100;
  const totalMonths = tenureYears * 12;
  const emi =
    monthlyRate === 0
      ? loanAmount / totalMonths
      : (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
        (Math.pow(1 + monthlyRate, totalMonths) - 1);

  const handleClose = () => {
    setSubmittedNotice('');
    setSubmitError('');
    setIsSubmitting(false);
    setEnquiryForm({ name: '', email: '', phone: '', message: '', userLocation: '' });
    setEnquiryErrors({ name: '', email: '', phone: '' });
    setEnquiryValidated(false);
    setEnquiryLoading(false);
    leadOtp.reset();
    onClose();
  };

  const handleEnquiryFieldChange = (e) => {
    const { name, value } = e.target;
    setEnquiryForm((prev) => ({ ...prev, [name]: value }));
    if (enquiryErrors[name]) {
      setEnquiryErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleEnquiryFieldBlur = (e) => {
    const { name, value } = e.target;
    if (name === 'name' || name === 'email' || name === 'phone') {
      const err =
        name === 'name'
          ? validateLeadName(value)
          : name === 'email'
            ? validateLeadEmail(value)
            : validateLeadPhone(value);
      setEnquiryErrors((prev) => ({ ...prev, [name]: err }));
    }
  };

  const enquiryProp = isEnquiryModal ? modalState.property : null;
  const enquiryProjectName = String(
    enquiryProp?.projectName || enquiryProp?.title || modalState?.title || ''
  ).trim();
  const enquiryBuilderName = String(
    enquiryProp?.builderName || enquiryProp?.developer || ''
  )
    .replace(/^by\s+/i, '')
    .trim();
  const enquirySlug = String(
    enquiryProp?.slugURL || enquiryProp?.slugUrl || enquiryProp?.slug || ''
  ).trim();
  const enquiryNormalizedDetail = enquiryProp
    ? {
        ...enquiryProp,
        slugURL: enquirySlug,
        projectName: enquiryProjectName,
      }
    : null;
  const enquiryNumericId = Number(enquiryProp?.id);
  const enquiryPropertyId =
    Number.isFinite(enquiryNumericId) && enquiryNumericId > 0 ? enquiryNumericId : undefined;

  const handleOfficialEnquirySubmit = async (e) => {
    e.preventDefault();
    const nameError = validateLeadName(enquiryForm.name);
    const emailError = validateLeadEmail(enquiryForm.email);
    const phoneError = validateLeadPhone(enquiryForm.phone);
    setEnquiryErrors({ name: nameError, email: emailError, phone: phoneError });
    setEnquiryValidated(true);

    if (nameError || emailError || phoneError) {
      toast.error('Please fill all fields correctly!');
      return;
    }

    try {
      setEnquiryLoading(true);
      const otpGate = await gateLeadFormOtp(leadOtp, enquiryForm.phone);
      if (!otpGate.ok) {
        if (otpGate.tone === 'info') {
          toast.info(otpGate.message);
        } else {
          toast.error(otpGate.message);
        }
        return;
      }

      const submitData = await buildEnquirySubmitData(
        {
          ...enquiryForm,
          enquiryFrom: enquiryProjectName || 'Project Detail',
          projectLink: buildEnquiryProjectLink(enquiryNormalizedDetail, pathname),
          pageName: 'Project Detail',
          ...(enquiryPropertyId ? { propertyId: enquiryPropertyId } : {}),
        },
        {
          property: {
            property_name: enquiryProjectName || null,
            project: enquiryProjectName || null,
            builder: enquiryBuilderName || null,
            city: enquiryProp?.cityName || null,
            locality: enquiryProp?.projectLocality || enquiryProp?.location || null,
            source_listing_page: pathname || null,
          },
          userLocation: enquiryForm.userLocation?.trim() || null,
        }
      );

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}enquiry/post`,
        submitData
      );
      if (response?.data?.isSuccess === 1) {
        if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
          window.gtag('event', 'generate_lead', {
            page_location: window.location.href,
          });
        }
        toast.success('Enquiry sent successfully');
        handleClose();
      } else {
        toast.error(
          response?.data?.message || 'Failed to send enquiry. Please try again.'
        );
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message ??
        err?.message ??
        'An error occurred. Please try again.';
      toast.error(msg);
    } finally {
      setEnquiryLoading(false);
    }
  };

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmittedNotice('');
    setIsSubmitting(true);
    try {
      const apiBase = (process.env.NEXT_PUBLIC_API_URL || '').trim();
      const payload = {
        name: leadForm.name.trim(),
        email: leadForm.email.trim(),
        phone: leadForm.phone.trim(),
        message: leadForm.message.trim(),
        enquiryFrom: modalState?.title || 'MPF Home Page',
        pageName: 'Home',
        projectLink: typeof window !== 'undefined' ? window.location.href : '/mpf',
      };
      if (apiBase) {
        const res = await fetch(`${apiBase.replace(/\/?$/, '/') }enquiry/post`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data?.isSuccess === 0) {
          throw new Error(data?.message || 'Failed to send enquiry. Please try again.');
        }
      }
      setLeadForm({ name: '', email: '', phone: '', message: '' });
      setSubmittedNotice(
        'Enquiry sent successfully! A My Property Fact advisor will reach out shortly.'
      );
    } catch (err) {
      setSubmitError(err?.message || 'Failed to send enquiry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChatSend = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const q = chatInput.trim();
    setChatLog((prev) => [
      ...prev,
      { sender: 'user', text: q },
      {
        sender: 'bot',
        text: `Showing verified RERA options matching "${q}": Eldeco 7 Peaks Residences (₹2.2 Cr*) and The Omaxe State Dwarka (₹66L*) have active site visits this week.`,
      },
    ]);
    setChatInput('');
  };

  return (
    <MpfModalWrapper
      isOpen={Boolean(modalState)}
      onClose={handleClose}
      maxWidth={isVideoModal ? (isLandscapeVideo ? 1040 : 820) : isEnquiryModal ? 920 : 540}
      cardClassName={
        isVideoModal
          ? `mpf-modal-card--video ${isLandscapeVideo ? 'mpf-modal-card--video-landscape' : ''}`.trim()
          : isEnquiryModal
            ? 'mpf-modal-card--enquiry'
            : ''
      }
      label={modalState.title || 'My Property Fact Dialog'}
    >
      {!isVideoModal && !isEnquiryModal && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: 'var(--mpf-green)' }}>
            {modalState.title}
          </h3>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close dialog"
            style={{
              width: 34,
              height: 34,
              borderRadius: 999,
              border: '1px solid var(--mpf-border)',
              background: 'var(--mpf-slate-surface)',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {isEnquiryModal && enquiryProp && (
        <LeadFormSplitLayout
          variant="modal"
          imageSrc={
            enquirySlug
              ? getLeadFormHeroImage({ projectDetail: enquiryNormalizedDetail })
              : enquiryProp.image || '/static/no_image.png'
          }
          imageAlt={getLeadFormHeroAlt({ projectDetail: enquiryNormalizedDetail })}
          badge={enquiryProjectName || null}
          eyebrow={enquirySlug ? 'Project enquiry' : 'My Property Fact'}
          title={enquirySlug ? 'Enquire About This Property' : 'Start Your Property Journey'}
          subtitle={
            enquirySlug
              ? 'Share your details and our expert will call you with pricing, floor plans, and site visit slots.'
              : 'Tell us what you need , residential, commercial, or investment , and we will call you back shortly.'
          }
          onClose={handleClose}
          className={leadFormSplitOtpActiveClass(leadOtp)}
        >
          <form
            ref={enquiryFormRef}
            noValidate
            onSubmit={handleOfficialEnquirySubmit}
            className={`lead-form-fields ${leadFormOtpActiveClass(leadOtp)}`.trim()}
          >
            <div className="lead-form-field--full">
              <input
                className={`lead-form-input${enquiryErrors.phone || (enquiryValidated && !enquiryForm.phone.trim()) ? ' is-invalid' : ''}`}
                type="tel"
                name="phone"
                placeholder="Phone Number"
                value={enquiryForm.phone}
                onChange={handleEnquiryFieldChange}
                onBlur={handleEnquiryFieldBlur}
                disabled={leadOtp.isVerified}
                required
              />
              {enquiryErrors.phone || (enquiryValidated && !enquiryForm.phone.trim()) ? (
                <div className="mpf-lead-field-error">
                  {enquiryErrors.phone || 'Please provide a valid phone number.'}
                </div>
              ) : null}
            </div>

            <div>
              <input
                className={`lead-form-input${enquiryErrors.name || (enquiryValidated && !enquiryForm.name.trim()) ? ' is-invalid' : ''}`}
                type="text"
                name="name"
                placeholder="Full Name"
                value={enquiryForm.name}
                onChange={handleEnquiryFieldChange}
                onBlur={handleEnquiryFieldBlur}
                required
              />
              {enquiryErrors.name || (enquiryValidated && !enquiryForm.name.trim()) ? (
                <div className="mpf-lead-field-error">
                  {enquiryErrors.name || 'Please provide a valid name.'}
                </div>
              ) : null}
            </div>

            <div>
              <input
                className={`lead-form-input${enquiryErrors.email || (enquiryValidated && !enquiryForm.email.trim()) ? ' is-invalid' : ''}`}
                type="email"
                name="email"
                placeholder="Email Address"
                value={enquiryForm.email}
                onChange={handleEnquiryFieldChange}
                onBlur={handleEnquiryFieldBlur}
                required
              />
              {enquiryErrors.email || (enquiryValidated && !enquiryForm.email.trim()) ? (
                <div className="mpf-lead-field-error">
                  {enquiryErrors.email || 'Please provide a valid email.'}
                </div>
              ) : null}
            </div>

            <div className="lead-form-field--full">
              <textarea
                className="lead-form-input lead-form-textarea"
                rows={2}
                name="message"
                placeholder="Message (optional)"
                value={enquiryForm.message}
                onChange={handleEnquiryFieldChange}
              />
            </div>

            <div className="lead-form-field--full">
              <input
                className="lead-form-input"
                type="text"
                name="userLocation"
                placeholder="Your location (optional)"
                value={enquiryForm.userLocation}
                onChange={handleEnquiryFieldChange}
                autoComplete="street-address"
              />
            </div>

            <LeadFormOtpStep
              phone={enquiryForm.phone}
              leadOtp={leadOtp}
              variant="plain"
              inputClassName="lead-form-input"
              className="lead-form-field--full"
              autoSubmitFormRef={enquiryFormRef}
            />

            <button
              type="submit"
              className="lead-form-submit lead-form-field--full"
              disabled={enquiryLoading || leadOtp.verifying}
            >
              {enquiryLoading ? 'Submitting...' : 'Request a Callback'}
            </button>
          </form>
          {!leadOtp.otpSent ? (
            <p className="lead-form-footer">
              Ready to help — we usually respond within one business day.
            </p>
          ) : null}
        </LeadFormSplitLayout>
      )}

      {modalState.type === 'tool' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {modalState.toolId === 'compare-properties' ? (
            <>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--mpf-muted)' }}>
                {comparedIds.length === 0
                  ? 'Select up to 3 properties using the compare button on any property card. Here are our top benchmark listings:'
                  : `Comparing ${comparedIds.length} shortlisted properties side by side:`}
              </p>
              <div style={{ display: 'grid', gap: 10 }}>
                {(comparedIds.length > 0
                  ? allProperties.filter((p) => comparedIds.includes(p.id))
                  : allProperties.slice(0, 3)
                ).map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                      padding: 12,
                      borderRadius: 10,
                      border: '1px solid var(--mpf-border)',
                      background: 'var(--mpf-cream-light)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{item.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--mpf-slate-500)' }}>
                        {item.developer} • RERA {item.rera || 'Verified'}
                      </div>
                    </div>
                    <strong style={{ color: 'var(--mpf-price-green)', whiteSpace: 'nowrap' }}>
                      <MpfPriceText
                        pricePrefix={item.pricePrefix}
                        priceSuffix={item.priceSuffix}
                        price={item.price}
                      />
                    </strong>
                    {comparedIds.includes(item.id) && (
                      <button
                        type="button"
                        onClick={() => onToggleCompare?.(item)}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: 'var(--mpf-red)',
                          cursor: 'pointer',
                          fontSize: 12,
                        }}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div style={{ display: 'grid', gap: 14 }}>
                <div style={{ fontSize: 13 }}>
                  <div style={{ marginBottom: 6 }}>
                    Loan Amount: <strong>₹{(loanAmount / 100000).toFixed(1)} Lakhs</strong>
                  </div>
                  <MpfRangeSlider
                    variant="modal"
                    thumbSize={18}
                    min={2000000}
                    max={50000000}
                    step={500000}
                    value={loanAmount}
                    ariaLabel="Loan Amount"
                    formatTooltip={(v) =>
                      v >= 10000000
                        ? `₹${(v / 10000000).toFixed(2).replace(/\.?0+$/, '')} Crore`
                        : `₹${Math.round(v / 100000)} Lakh`
                    }
                    onChange={(val) => setLoanAmount(val)}
                  />
                </div>
                <div style={{ fontSize: 13 }}>
                  <div style={{ marginBottom: 6 }}>
                    Interest Rate: <strong>{rate.toFixed(2)}% p.a.</strong>
                  </div>
                  <MpfRangeSlider
                    variant="modal"
                    thumbSize={18}
                    min={7}
                    max={11.5}
                    step={0.1}
                    value={rate}
                    ariaLabel="Interest Rate"
                    formatTooltip={(v) => `${Number(v).toFixed(2)}% p.a.`}
                    onChange={(val) => setRate(val)}
                  />
                </div>
                <div style={{ fontSize: 13 }}>
                  <div style={{ marginBottom: 6 }}>
                    Tenure: <strong>{tenureYears} Years</strong>
                  </div>
                  <MpfRangeSlider
                    variant="modal"
                    thumbSize={18}
                    min={5}
                    max={30}
                    step={1}
                    value={tenureYears}
                    ariaLabel="Tenure Years"
                    formatTooltip={(v) => `${v} ${v === 1 ? 'Year' : 'Years'}`}
                    onChange={(val) => setTenureYears(val)}
                  />
                </div>
              </div>
              <div
                style={{
                  background: 'var(--mpf-mint)',
                  padding: 16,
                  borderRadius: 12,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontSize: 14, color: 'var(--mpf-green)', fontWeight: 500 }}>
                  Estimated Monthly EMI
                </span>
                <strong style={{ fontSize: 22, color: 'var(--mpf-green)' }}>
                  ₹{Math.round(emi).toLocaleString('en-IN')} / mo
                </strong>
              </div>
            </>
          )}
        </div>
      )}

      {isVideoModal && activeVideo && (
        <div className="mpf-video-popup-shell">
          <button
            type="button"
            className="mpf-video-popup-close"
            onClick={handleClose}
            aria-label="Close video player"
          >
            <X size={18} />
          </button>

          <div className="mpf-video-popup-stage">
            {videoPlaylist.length > 1 && (
              <button
                type="button"
                className="mpf-video-popup-arrow"
                aria-label="Previous video"
                disabled={videoIdx === 0}
                onClick={() => setVideoIdx((i) => Math.max(0, i - 1))}
              >
                <ChevronLeft size={20} />
              </button>
            )}

            <div
              className={`mpf-video-popup-frame ${
                isLandscapeVideo ? 'mpf-video-popup-frame--landscape' : ''
              }`.trim()}
            >
              <div className="mpf-video-popup-topbar">
                <img src="/logo.webp" alt="My Property Fact" width={26} height={26} />
                <span>{activeVideo.handle || 'my.property.fact'}</span>
              </div>

              {activeVideo.videoUrl ? (
                <video
                  key={activeVideo.videoUrl}
                  src={normalizeMediaUrl(activeVideo.videoUrl)}
                  poster={activeVideo.image}
                  controls
                  autoPlay
                  playsInline
                  preload="auto"
                  className="mpf-video-popup-player"
                  onCanPlay={(e) => {
                    e.currentTarget.play().catch(() => {});
                  }}
                />
              ) : activeVideo.embedUrl ? (
                <iframe
                  key={activeVideo.embedUrl}
                  src={activeVideo.embedUrl}
                  title={activeVideo.title}
                  className="mpf-video-popup-iframe"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  scrolling="no"
                />
              ) : (
                <img
                  src={activeVideo.image}
                  alt={activeVideo.title}
                  className="mpf-video-popup-player"
                />
              )}
            </div>

            {videoPlaylist.length > 1 && (
              <button
                type="button"
                className="mpf-video-popup-arrow"
                aria-label="Next video"
                disabled={videoIdx === videoPlaylist.length - 1}
                onClick={() => setVideoIdx((i) => Math.min(videoPlaylist.length - 1, i + 1))}
              >
                <ChevronRight size={20} />
              </button>
            )}
          </div>

          <div className="mpf-video-popup-cloud">
            <div className="mpf-video-popup-cloud__badge">
              {activeVideo.kind}
              {activeVideo.duration ? ` • ${activeVideo.duration}` : ''}
            </div>
            <h4 className="mpf-video-popup-cloud__title">{activeVideo.title}</h4>
            <p className="mpf-video-popup-cloud__text">
              {activeVideo.topic ||
                `${activeVideo.handle || '@my.property.fact'} — Verified property video by My Property Fact.`}
            </p>
          </div>
        </div>
      )}

      {modalState.type === 'city' && modalState.cityName && (
        <div style={{ display: 'grid', gap: 12 }}>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--mpf-muted)' }}>
            Verified projects and locality insights available in <strong>{modalState.cityName}</strong>:
          </p>
          <div style={{ display: 'grid', gap: 8 }}>
            {CITIES.filter((c) => c.name === modalState.cityName).map((city) => (
              <div
                key={city.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: 12,
                  borderRadius: 12,
                  background: 'var(--mpf-mint)',
                }}
              >
                <img
                  src={city.image}
                  alt={city.name}
                  style={{ width: 72, height: 52, objectFit: 'cover', borderRadius: 8 }}
                />
                <div>
                  <div style={{ fontWeight: 700 }}>{city.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--mpf-green)' }}>{city.count}</div>
                </div>
              </div>
            ))}
          </div>
          <a
            href="#explore-projects"
            className="mpf-btn-primary"
            style={{ textAlign: 'center' }}
            onClick={handleClose}
          >
            Jump to Project Listings
          </a>
        </div>
      )}

      {modalState.type === 'profile' && (
        <div style={{ display: 'grid', gap: 12 }}>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--mpf-muted)' }}>
            Shortlisted properties: <strong>{savedIds.length}</strong> • Comparing:{' '}
            <strong>{comparedIds.length}</strong>
          </p>
          {savedIds.length === 0 ? (
            <div style={{ padding: 16, borderRadius: 12, background: 'var(--mpf-cream)', fontSize: 13 }}>
              Tap the heart icon on any property card to save it to your shortlist.
            </div>
          ) : (
            allProperties
              .filter((p) => savedIds.includes(p.id))
              .map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: 12,
                    borderRadius: 10,
                    border: '1px solid var(--mpf-border)',
                  }}
                >
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{p.title}</span>
                  <strong style={{ color: 'var(--mpf-price-green)' }}>
                    <MpfPriceText
                      pricePrefix={p.pricePrefix}
                      priceSuffix={p.priceSuffix}
                      price={p.price}
                    />
                  </strong>
                </div>
              ))
          )}
        </div>
      )}

      {modalState.type === 'chatbot' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Image
              src={asset('169e8b75a45c575a.png')}
              alt=""
              width={40}
              height={40}
              sizes="40px"
              loading="lazy"
              quality={75}
            />
            <span style={{ fontSize: 13, color: 'var(--mpf-muted)' }}>
              Instant RERA & Locality Guidance
            </span>
          </div>
          <div
            style={{
              background: 'var(--mpf-slate-surface)',
              borderRadius: 12,
              padding: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              maxHeight: 240,
              overflowY: 'auto',
            }}
          >
            {chatLog.map((entry, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: entry.sender === 'user' ? 'flex-end' : 'flex-start',
                  background: entry.sender === 'user' ? 'var(--mpf-green)' : 'var(--mpf-mint)',
                  color: entry.sender === 'user' ? 'var(--mpf-white)' : 'var(--mpf-ink)',
                  padding: '8px 12px',
                  borderRadius: 10,
                  fontSize: 13,
                  maxWidth: '85%',
                }}
              >
                {entry.text}
              </div>
            ))}
          </div>
          <form onSubmit={handleChatSend} style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask about price, RERA, or site visits..."
              style={{
                flex: 1,
                border: '1px solid var(--mpf-border-strong)',
                borderRadius: 10,
                padding: '10px 12px',
                fontSize: 14,
              }}
            />
            <button type="submit" className="mpf-btn-primary" style={{ borderRadius: 10 }}>
              Send
            </button>
          </form>
        </div>
      )}

      {(modalState.type === 'lead' || modalState.type === 'post') && (
        <form onSubmit={handleLeadSubmit} style={{ display: 'grid', gap: 12 }}>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--mpf-muted)' }}>
            {modalState.type === 'post'
              ? 'List your verified residential or commercial property with My Property Fact.'
              : 'Share your contact details for an unbiased advisor callback.'}
          </p>
          <input
            type="text"
            required
            value={leadForm.name}
            onChange={(e) => setLeadForm((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="Full Name"
            style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid var(--mpf-border-strong)' }}
          />
          <input
            type="email"
            required
            value={leadForm.email}
            onChange={(e) => setLeadForm((prev) => ({ ...prev, email: e.target.value }))}
            placeholder="Email Address"
            style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid var(--mpf-border-strong)' }}
          />
          <input
            type="tel"
            required
            value={leadForm.phone}
            onChange={(e) => setLeadForm((prev) => ({ ...prev, phone: e.target.value }))}
            placeholder="Phone Number (+91)"
            style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid var(--mpf-border-strong)' }}
          />
          <input
            type="text"
            value={leadForm.message}
            onChange={(e) => setLeadForm((prev) => ({ ...prev, message: e.target.value }))}
            placeholder={
              modalState.type === 'post'
                ? 'Project Name & City'
                : 'Preferred Location or Project'
            }
            style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid var(--mpf-border-strong)' }}
          />
          <button type="submit" className="mpf-btn-primary" disabled={isSubmitting}>
            {isSubmitting
              ? 'Sending...'
              : modalState.type === 'post'
                ? 'Submit Property Listing'
                : 'Request Advisor Callback'}
          </button>
          {submitError && (
            <p style={{ margin: 0, fontSize: 13, color: 'var(--mpf-red)', fontWeight: 600 }}>
              {submitError}
            </p>
          )}
          {submittedNotice && (
            <p style={{ margin: 0, fontSize: 13, color: 'var(--mpf-price-green)', fontWeight: 600 }}>
              {submittedNotice}
            </p>
          )}
        </form>
      )}
    </MpfModalWrapper>
  );
}
