'use client';

import { motion } from 'framer-motion';
import Split from './MpfSplit';
import { DEVELOPER_HEXES } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateDeveloperHoneycomb, animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

function HexWing({ items, side }) {
  const rows = [0, 1, 2].map((r) =>
    items
      .filter((x) => x.row === r)
      .sort((a, b) => a.col - b.col)
  );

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
          {rowItems.map((item) => (
            <motion.div
              key={item.name + item.row + item.col}
              className="mpf-hex-item"
              title={item.name}
              whileHover={{ y: -5, scale: 1.06 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            >
              <img src={item.image} alt={item.name} />
            </motion.div>
          ))}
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
          <HexWing items={DEVELOPER_HEXES.left} side="left" />

          <div className="mpf-hex-center-wrap">
            <motion.div
              className="mpf-hex-center"
              whileHover={{ scale: 1.04, rotate: 1.5 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            >
              <img
                src={DEVELOPER_HEXES.center.hexBg}
                alt=""
                aria-hidden="true"
                className="mpf-hex-center-bg"
              />
              <div className="mpf-hex-center-crest">
                <img src={DEVELOPER_HEXES.center.logo} alt={DEVELOPER_HEXES.center.name} />
              </div>
            </motion.div>
          </div>

          <HexWing items={DEVELOPER_HEXES.right} side="right" />
        </div>
      </div>
    </section>
  );
}
