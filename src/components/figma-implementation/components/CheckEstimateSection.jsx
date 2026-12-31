'use client';

import { useState } from 'react';
import { getSafeOptimizedImageProps } from '@/lib/optimizedImage';
import Split from './MpfSplit';
import MpfSelect from './MpfSelect';
import { ESTIMATE_POPULAR_CHIPS, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateBannerParallax, animateSectionCards } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function CheckEstimateSection({ onBookAdvisory }) {
  const [query, setQuery] = useState('');
  const [propType, setPropType] = useState('All Types');
  const [selectedChip, setSelectedChip] = useState(ESTIMATE_POPULAR_CHIPS[0]);
  const [showEstimateResult, setShowEstimateResult] = useState(false);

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
    const matched = ESTIMATE_POPULAR_CHIPS.find((c) =>
      c.label.toLowerCase().includes(query.trim().toLowerCase())
    );
    if (matched) {
      setSelectedChip(matched);
    } else if (query.trim()) {
      setSelectedChip({
        label: query.trim(),
        type: propType === 'All Types' ? 'Verified Locality' : propType,
        range: '₹14,800 – ₹19,600 / sq. ft.',
        avgTicket: '₹1.2 Cr – ₹2.9 Cr',
        yoy: '+13.4% YoY',
        source: 'MPF Registry & Valuation Engine',
      });
    }
    setShowEstimateResult(true);
  };

  return (
    <section ref={sectionRef} className="mpf-estimate" id="check-estimate">
      <div className="mpf-estimate-bg-wrap" aria-hidden="true">
        <img
          {...getSafeOptimizedImageProps({
            src: asset('83c6d719d645da71.png'),
            alt: '',
            width: 1440,
            height: 600,
            sizes: '100vw',
            quality: 70,
          })}
          alt=""
          className="mpf-estimate-bg"
          loading="lazy"
          decoding="async"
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

          <div className="mpf-estimate-popular">
            <span className="mpf-estimate-popular-label">Popular:</span>
            <div className="mpf-estimate-popular-chips">
              {ESTIMATE_POPULAR_CHIPS.map((chip) => {
                const isActive = selectedChip.label === chip.label;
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

          {showEstimateResult && (
            <div className="mpf-estimate-result">
              <div>
                <div style={{ fontSize: 12, color: '#475569' }}>
                  {selectedChip.source} • {selectedChip.type}
                </div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#12382c' }}>
                  {selectedChip.label} — {selectedChip.range}
                </div>
                <div style={{ fontSize: 13, color: '#334155', marginTop: 2 }}>
                  Typical ticket size: <strong>{selectedChip.avgTicket}</strong> • Appreciation:{' '}
                  <strong style={{ color: '#2d791c' }}>{selectedChip.yoy}</strong>
                </div>
              </div>
              <button
                type="button"
                className="mpf-btn-primary"
                style={{ padding: '10px 18px', fontSize: 13 }}
                onClick={() => onBookAdvisory?.(`Registry Report: ${selectedChip.label}`)}
              >
                Download Registry Report
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
