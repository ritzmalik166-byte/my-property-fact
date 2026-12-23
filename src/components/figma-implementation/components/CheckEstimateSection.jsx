'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Split from './MpfSplit';
import MpfSelect from './MpfSelect';
import { asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateBannerParallax, animateSectionCards } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function CheckEstimateSection({ chips = [], onBookAdvisory }) {
  const router = useRouter();
  const chipList = Array.isArray(chips) ? chips : [];
  const [selectedChip, setSelectedChip] = useState(() => chipList[0] || null);
  const [query, setQuery] = useState(() => chipList[0]?.label || '');
  const [propType, setPropType] = useState('All Types');
  const [showEstimateResult, setShowEstimateResult] = useState(() => chipList.length > 0);

  useEffect(() => {
    if (!chipList.length) return;
    setSelectedChip((prev) => {
      if (prev && chipList.some((c) => c.label === prev.label)) return prev;
      return chipList[0];
    });
    setQuery((prev) => prev || chipList[0].label);
    setShowEstimateResult(true);
  }, [chipList]);

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateBannerParallax(el, '.mpf-estimate-bg');
    animateSectionCards(el, '.mpf-estimate-head, .mpf-estimate-bar, .mpf-estimate-popular', 0.08);
  }, []);

  const handleChipClick = (chip) => {
    setSelectedChip(chip);
    setQuery(chip.label);
    setShowEstimateResult(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    const matched = chipList.find((c) =>
      c.label.toLowerCase().includes(trimmed.toLowerCase())
    );
    if (matched) {
      setSelectedChip(matched);
      setShowEstimateResult(true);
      return;
    }
    if (trimmed) {
      const params = new URLSearchParams();
      params.set('search', trimmed);
      if (propType && propType !== 'All Types') {
        params.set('propertyType', propType);
      }
      router.push(`/projects?${params.toString()}`);
      return;
    }
    router.push('/property-rate-and-trend');
  };

  return (
    <section ref={sectionRef} className="mpf-estimate" id="check-estimate">
      <div className="mpf-estimate-bg-wrap" aria-hidden="true">
        <img
          src={asset('83c6d719d645da71.png')}
          alt=""
          className="mpf-estimate-bg"
        />
        <div className="mpf-estimate-scrim" />
      </div>

      <div className="mpf-container">
        <div className="mpf-estimate-inner">
          <div className="mpf-estimate-head">
            <img
              src={asset('e1e563a08a66d2c1.svg')}
              alt=""
              width={34}
              height={34}
              className="mpf-estimate-icon"
            />
            <div>
              <Split
                as="h2"
                text="Check Estimated Transaction Price of any Property"
                by="words"
                className="mpf-estimate-title"
              />
              <p className="mpf-estimate-sub">
                Verified registry benchmarks and real-time locality valuations. Search any property or neighborhood to view instant pricing insights.
              </p>
            </div>
          </div>

          <form className="mpf-estimate-bar" onSubmit={handleSubmit}>
            <div className="mpf-estimate-input-group">
              <img src={asset('0f5ca70f8023c693.svg')} alt="" width={18} height={18} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search property or locality (e.g., The Omaxe State, DLF Privana)..."
                aria-label="Search property or locality"
              />
            </div>

            <MpfSelect
              ariaLabel="Property valuation type"
              variant="inline"
              value={propType}
              options={[
                { value: 'All Types', label: 'All Types' },
                { value: 'Residential', label: 'Residential' },
                { value: 'Commercial', label: 'Commercial' },
                { value: 'Plots', label: 'Plots / SCO' },
              ]}
              onChange={setPropType}
            />

            <button type="submit" className="mpf-estimate-submit">
              <span>Check Price</span>
              <span className="mpf-estimate-submit-dot" aria-hidden="true">
                <img src={asset('dd7ebba6c702d79c.svg')} alt="" width={14} height={14} />
              </span>
            </button>
          </form>

          {chipList.length > 0 && (
            <div className="mpf-estimate-popular">
              <span className="mpf-estimate-popular-label">Popular:</span>
              <div className="mpf-estimate-popular-chips">
                {chipList.map((chip) => {
                  const isActive = selectedChip?.label === chip.label;
                  return (
                    <button
                      key={chip.label}
                      type="button"
                      className={`mpf-estimate-chip ${isActive ? 'mpf-estimate-chip--active' : ''}`}
                      onClick={() => handleChipClick(chip)}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {showEstimateResult && selectedChip && (
            <div className="mpf-estimate-result">
              <div>
                <div style={{ fontSize: 12, color: '#475569' }}>
                  {selectedChip.source} • {selectedChip.type}
                </div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#12382c' }}>
                  {selectedChip.label} — {selectedChip.range}
                </div>
                <div style={{ fontSize: 13, color: '#334155', marginTop: 2 }}>
                  Typical ticket range: <strong>{selectedChip.avgTicket}</strong> • Status:{' '}
                  <strong style={{ color: '#2d791c' }}>{selectedChip.yoy}</strong>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {selectedChip.href && (
                  <Link
                    href={selectedChip.href}
                    className="mpf-btn-outline"
                    style={{ padding: '10px 16px', fontSize: 13 }}
                  >
                    Explore {selectedChip.label}
                  </Link>
                )}
                <button
                  type="button"
                  className="mpf-btn-primary"
                  style={{ padding: '10px 18px', fontSize: 13 }}
                  onClick={() => onBookAdvisory?.(`Registry Report: ${selectedChip.label}`)}
                >
                  Request Valuation Report
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
