'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { MpfModalWrapper } from './MpfMotion';
import { MpfPriceText } from './PropertyCard';
import MpfRangeSlider from './MpfRangeSlider';
import { CITIES, asset } from '../data/mpfData';
import { normalizeMediaUrl } from '../data/mpfLiveAdapters';

export default function InteractiveModals({
  modalState,
  onClose,
  allProperties,
  comparedIds,
  onToggleCompare,
  savedIds,
}) {
  const [loanAmount, setLoanAmount] = useState(12000000);
  const [rate, setRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);
  const [submittedNotice, setSubmittedNotice] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [leadForm, setLeadForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [chatInput, setChatInput] = useState('');
  const [chatLog, setChatLog] = useState([
    {
      sender: 'bot',
      text: 'Hello! Ask me about RERA-verified projects in Noida, Greater Noida, Dwarka, or Gurugram.',
    },
  ]);
  const [videoIdx, setVideoIdx] = useState(0);

  useEffect(() => {
    if (modalState?.type === 'video') {
      setVideoIdx(Number.isInteger(modalState.video?.playlistIndex) ? modalState.video.playlistIndex : 0);
    }
  }, [modalState]);

  if (!modalState) return null;

  const isVideoModal = modalState.type === 'video' && Boolean(modalState.video);
  const videoPlaylist = Array.isArray(modalState.video?.playlist) && modalState.video.playlist.length
    ? modalState.video.playlist
    : modalState.video
      ? [modalState.video]
      : [];
  const activeVideo = isVideoModal ? videoPlaylist[videoIdx] || modalState.video : null;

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
    onClose();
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
      maxWidth={isVideoModal ? 820 : 540}
      cardClassName={isVideoModal ? 'mpf-modal-card--video' : ''}
      label={modalState.title || 'My Property Fact Dialog'}
    >
      {!isVideoModal && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#12382c' }}>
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
              border: '1px solid #e2e8f0',
              background: '#f8fafc',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {modalState.type === 'property' && modalState.property && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <img
            src={modalState.property.image}
            alt={modalState.property.title}
            style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 12 }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <span style={{ fontSize: 13, color: '#475569' }}>
              {modalState.property.developer} • {modalState.property.location}
            </span>
            <strong style={{ color: '#2d791c', fontSize: 18 }}>
              <MpfPriceText
                pricePrefix={modalState.property.pricePrefix}
                priceSuffix={modalState.property.priceSuffix}
                price={modalState.property.price}
              />
            </strong>
          </div>
          <div
            style={{
              background: '#e8f0ed',
              padding: '10px 14px',
              borderRadius: 10,
              fontSize: 13,
              color: '#12382c',
            }}
          >
            <strong>RERA Verified:</strong> {modalState.property.rera || 'UPRERAPRJ708214'}
          </div>
          {modalState.property.description && (
            <p style={{ margin: 0, fontSize: 14, color: '#334155', lineHeight: 1.6 }}>
              {modalState.property.description}
            </p>
          )}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {modalState.property.slugURL && (
              <Link
                href={`/mpf/${modalState.property.slugURL}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mpf-btn-primary"
                style={{ flex: 1, textAlign: 'center', textDecoration: 'none' }}
                onClick={handleClose}
              >
                View Full Project Page
              </Link>
            )}
            <button
              type="button"
              className={modalState.property.slugURL ? 'mpf-btn-outline' : 'mpf-btn-primary'}
              style={{ flex: 1 }}
              onClick={() =>
                setSubmittedNotice(`Site visit callback requested for ${modalState.property.title}.`)
              }
            >
              Book Priority Site Visit
            </button>
          </div>
          {submittedNotice && (
            <p style={{ margin: 0, fontSize: 13, color: '#2d791c', fontWeight: 600 }}>
              {submittedNotice}
            </p>
          )}
        </div>
      )}

      {modalState.type === 'tool' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {modalState.toolId === 'compare-properties' ? (
            <>
              <p style={{ margin: 0, fontSize: 14, color: '#475569' }}>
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
                      border: '1px solid #e2e8f0',
                      background: '#f9f9f8',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{item.title}</div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>
                        {item.developer} • RERA {item.rera || 'Verified'}
                      </div>
                    </div>
                    <strong style={{ color: '#2d791c', whiteSpace: 'nowrap' }}>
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
                          color: '#dc2626',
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
                  background: '#e8f0ed',
                  padding: 16,
                  borderRadius: 12,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontSize: 14, color: '#12382c', fontWeight: 500 }}>
                  Estimated Monthly EMI
                </span>
                <strong style={{ fontSize: 22, color: '#12382c' }}>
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

            <div className="mpf-video-popup-frame">
              <div className="mpf-video-popup-topbar">
                <img src="/logo.webp" alt="My Property Fact" width={26} height={26} />
                <span>my.property.fact</span>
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
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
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
          <p style={{ margin: 0, fontSize: 14, color: '#475569' }}>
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
                  background: '#e8f0ed',
                }}
              >
                <img
                  src={city.image}
                  alt={city.name}
                  style={{ width: 72, height: 52, objectFit: 'cover', borderRadius: 8 }}
                />
                <div>
                  <div style={{ fontWeight: 700 }}>{city.name}</div>
                  <div style={{ fontSize: 13, color: '#12382c' }}>{city.count}</div>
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
          <p style={{ margin: 0, fontSize: 14, color: '#475569' }}>
            Shortlisted properties: <strong>{savedIds.length}</strong> • Comparing:{' '}
            <strong>{comparedIds.length}</strong>
          </p>
          {savedIds.length === 0 ? (
            <div style={{ padding: 16, borderRadius: 12, background: '#f6f3ec', fontSize: 13 }}>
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
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{p.title}</span>
                  <strong style={{ color: '#2d791c' }}>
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
            <span style={{ fontSize: 13, color: '#475569' }}>
              Instant RERA & Locality Guidance
            </span>
          </div>
          <div
            style={{
              background: '#f8fafc',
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
                  background: entry.sender === 'user' ? '#12382c' : '#e8f0ed',
                  color: entry.sender === 'user' ? '#ffffff' : '#0f172a',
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
                border: '1px solid #cbd5e1',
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
          <p style={{ margin: 0, fontSize: 13, color: '#475569' }}>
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
            style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid #cbd5e1' }}
          />
          <input
            type="email"
            required
            value={leadForm.email}
            onChange={(e) => setLeadForm((prev) => ({ ...prev, email: e.target.value }))}
            placeholder="Email Address"
            style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid #cbd5e1' }}
          />
          <input
            type="tel"
            required
            value={leadForm.phone}
            onChange={(e) => setLeadForm((prev) => ({ ...prev, phone: e.target.value }))}
            placeholder="Phone Number (+91)"
            style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid #cbd5e1' }}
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
            style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid #cbd5e1' }}
          />
          <button type="submit" className="mpf-btn-primary" disabled={isSubmitting}>
            {isSubmitting
              ? 'Sending...'
              : modalState.type === 'post'
                ? 'Submit Property Listing'
                : 'Request Advisor Callback'}
          </button>
          {submitError && (
            <p style={{ margin: 0, fontSize: 13, color: '#dc2626', fontWeight: 600 }}>
              {submitError}
            </p>
          )}
          {submittedNotice && (
            <p style={{ margin: 0, fontSize: 13, color: '#2d791c', fontWeight: 600 }}>
              {submittedNotice}
            </p>
          )}
        </form>
      )}
    </MpfModalWrapper>
  );
}
