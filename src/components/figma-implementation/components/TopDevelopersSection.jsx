'use client';

import Split from './MpfSplit';
import { DEVELOPER_HEXES } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateDeveloperHoneycomb } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

function HexColumn({ items, middle = false }) {
  return (
    <div className={`mpf-hex-col ${middle ? 'mpf-hex-col--middle' : ''}`}>
      {items.map((item) => (
        <div key={item.name + item.row + item.col} className="mpf-hex-wrap">
          <div className="mpf-hex-item" title={item.name}>
            <img src={item.image} alt={item.name} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function TopDevelopersSection() {
  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateDeveloperHoneycomb(el);
  }, []);

  const leftCols = [0, 1, 2].map((col) => DEVELOPER_HEXES.left.filter((x) => x.col === col));
  const rightCols = [0, 1, 2].map((col) => DEVELOPER_HEXES.right.filter((x) => x.col === col));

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
          <div className="mpf-hex-wing" aria-label="Featured developer partners">
            {leftCols.map((colItems, idx) => (
              <HexColumn key={`left-${idx}`} items={colItems} middle={idx === 1} />
            ))}
          </div>

          <div className="mpf-hex-center-wrap">
            <div className="mpf-hex-center">
              <img src={DEVELOPER_HEXES.center.logo} alt={DEVELOPER_HEXES.center.name} />
            </div>
          </div>

          <div className="mpf-hex-wing" aria-label="Additional developer partners">
            {rightCols.map((colItems, idx) => (
              <HexColumn key={`right-${idx}`} items={colItems} middle={idx === 1} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
