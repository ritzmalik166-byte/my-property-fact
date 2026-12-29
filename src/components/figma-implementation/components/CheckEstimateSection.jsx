'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Split from './MpfSplit';
import MpfSelect from './MpfSelect';
import { asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateBannerParallax, animateSectionCards } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function CheckEstimateSection({ chips = [] }) {
  const router = useRouter();
  const chipList = Array.isArray(chips) ? chips : [];
  const [selectedChip, setSelectedChip] = useState(chipList[0]?.label || '');
  const [query, setQuery] = useState('');
  const [propType, setPropType] = useState('All Types');

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateBannerParallax(el, '.mpf-estimate-bg');
    animateSectionCards(el, '.mpf-estimate-head, .mpf-estimate-bar, .mpf-estimate-popular', 0.08);
  }, []);

  const handleChipClick = (chip) => {
    setSelectedChip(chip.label);
    setQuery(chip.label);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      const matched = chipList.find((c) => c.label.toLowerCase() === trimmed.toLowerCase());
      if (matched?.href && propType === 'All Types') {
        router.push(matched.href);
        return;
      }
      const params = new URLSearchParams();
      params.set('search', trimmed);
      if (propType && propType !== 'All Types') {
        params.set('propertyType', propType);
      }
      router.push(`/mpf/projects?${params.toString()}`);
      return;
    }
    router.push('/property-rate-and-trend');
  };

  return (
    <section ref={sectionRef} className="mpf-estimate" id="check-estimate">
      <div className="mpf-estimate-bg-wrap" aria-hidden="true">
        <Image
          src={asset('83c6d719d645da71.png')}
          alt=""
          width={1196}
          height={622}
          sizes="100vw"
          loading="lazy"
          quality={75}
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
                placeholder="Search property or locality (e.g., Gurugram, Noida, Greater Noida)..."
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
                  const isActive = selectedChip === chip.label;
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
        </div>
      </div>
    </section>
  );
}
