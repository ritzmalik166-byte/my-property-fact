'use client';

import Split from './MpfSplit';
import { DEVELOPER_HEXES } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateDeveloperHoneycomb, animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

const FLOAT_TIMINGS = [
  { dur: '5.2s', delay: '-0.6s', y: '-3.5px' },
  { dur: '6.1s', delay: '-2.1s', y: '-3px' },
  { dur: '4.8s', delay: '-1.3s', y: '-4px' },
  { dur: '5.7s', delay: '-3.4s', y: '-3px' },
  { dur: '6.4s', delay: '-0.9s', y: '-4px' },
  { dur: '5.0s', delay: '-2.7s', y: '-3.5px' },
  { dur: '5.9s', delay: '-1.8s', y: '-3px' },
  { dur: '4.7s', delay: '-3.9s', y: '-4px' },
  { dur: '6.2s', delay: '-1.1s', y: '-3.5px' },
];

function HexWing({ items, side }) {
  const rows = [0, 1, 2].map((r) =>
    items
      .filter((x) => x.row === r)
      .sort((a, b) => a.col - b.col)
  );

  let hexCounter = side === 'right' ? 3 : 0;

  return (
    <div
      className={`mpf-hex-wing mpf-hex-wing--${side}`}
      aria-label={side === 'left' ? 'Featured developer partners' : 'Additional developer partners'}
    >
      {rows.map((rowItems, rIdx) => (
        <div
          key={`${side}-row-${rIdx}`}
          className={`mpf-hex-row ${rIdx === 1 ? `mpf-hex-row--stagger-${side}` : ''}`}
        >
          {rowItems.map((item) => {
            const timing = FLOAT_TIMINGS[hexCounter % FLOAT_TIMINGS.length];
            hexCounter += 1;
            return (
              <div
                key={item.name + item.row + item.col}
                className="mpf-hex-item"
                title={item.name}
                data-wing={side}
                tabIndex={0}
              >
                <span
                  className="mpf-hex-float"
                  style={{
                    '--mpf-float-dur': timing.dur,
                    '--mpf-float-delay': timing.delay,
                    '--mpf-float-y': timing.y,
                  }}
                >
                  <span className="mpf-hex-card">
                    <svg className="mpf-hex-bg-svg" viewBox="0 0 106 122" aria-hidden="true">
                      <path
                        d="M48.5 3.6 Q53 1 57.5 3.6 L100 28.2 Q104.5 30.8 104.5 36 V86 Q104.5 91.2 100 93.8 L57.5 118.4 Q53 121 48.5 118.4 L6 93.8 Q1.5 91.2 1.5 86 V36 Q1.5 30.8 6 28.2 Z"
                        fill="#ffffff"
                      />
                    </svg>
                    <img src={item.image} alt={item.name} />
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function TopDevelopersSection() {
  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionHeader(el);
    animateDeveloperHoneycomb(el);
  }, []);

  return (
    <section ref={sectionRef} className="mpf-developers" id="top-developers">
      <div className="mpf-container">
        <div className="mpf-section-header mpf-section-header--center">
          <div>
            <p className="mpf-eyebrow">OUR TOP DEVELOPERS</p>
            <Split
              as="h2"
              text="Trusted By Leading Developers"
              by="words"
              className="mpf-section-title"
            />
          </div>
        </div>

        <div className="mpf-honeycomb-stage">
          <svg className="mpf-hex-connections" aria-hidden="true" />

          <HexWing items={DEVELOPER_HEXES.left} side="left" />

          <div className="mpf-hex-center-wrap">
            <span className="mpf-hex-center-glow" aria-hidden="true" />
            <div className="mpf-hex-center">
              <img
                src={DEVELOPER_HEXES.center.hexBg}
                alt=""
                aria-hidden="true"
                className="mpf-hex-center-bg"
              />
              <div className="mpf-hex-center-crest">
                <img src={DEVELOPER_HEXES.center.logo} alt={DEVELOPER_HEXES.center.name} />
              </div>
            </div>
          </div>

          <HexWing items={DEVELOPER_HEXES.right} side="right" />
        </div>
      </div>
    </section>
  );
}
