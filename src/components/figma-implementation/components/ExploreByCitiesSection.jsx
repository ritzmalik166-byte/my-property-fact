'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import Split from './MpfSplit';
import { MpfModalWrapper } from './MpfMotion';
import { DIRECTORY_CITY_TABS, DIRECTORY_ROWS } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateRowsStagger, animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function ExploreByCitiesSection({
  rows = DIRECTORY_ROWS,
  onSelectDirectoryLink,
}) {
  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [modalRow, setModalRow] = useState(null);
  const directoryRows = rows?.length ? rows : DIRECTORY_ROWS;

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionHeader(el);
    animateRowsStagger(el, '.mpf-directory-row');
  }, []);

  useEffect(() => {
    if (!modalRow) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalRow(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalRow]);

  return (
    <section ref={sectionRef} className="mpf-directory" id="explore-by-cities">
      <div className="mpf-container">
        <Split
          as="h2"
          text="Explore Properties Across India"
          by="words"
          className="mpf-section-title"
        />
        <p className="mpf-section-subtitle">
          Quick-jump directory to verified apartments, new launches, commercial hubs, and ready-to-move flats by city.
        </p>

        <div className="mpf-pill-tabs" style={{ marginTop: 22 }} role="tablist" aria-label="Filter cities directory">
          {DIRECTORY_CITY_TABS.map((city) => {
            const isActive = selectedCity === city;
            return (
              <button
                key={city}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`mpf-pill-tab mpf-pill-tab--square ${isActive ? 'mpf-pill-tab--active' : ''}`}
                onClick={() => setSelectedCity(city)}
              >
                {city}
              </button>
            );
          })}
        </div>

        <div className="mpf-directory-rows">
          {directoryRows.map((row) => {
            const filteredLinks =
              selectedCity === 'All Cities'
                ? row.links
                : row.links.filter((l) => l.city === selectedCity);
            let visibleLinks = filteredLinks;
            let hasMore = false;
            if (filteredLinks.length > 3) {
              const threeLen =
                filteredLinks[0].label.length +
                filteredLinks[1].label.length +
                filteredLinks[2].label.length;
              const cap = threeLen > 78 ? 2 : 3;
              visibleLinks = filteredLinks.slice(0, cap);
              hasMore = true;
            }

            return (
              <div key={row.id} className="mpf-directory-row">
                <div>
                  <h3 className="mpf-directory-row-title">{row.title}</h3>
                  <div className="mpf-directory-row-count">{row.count}</div>
                </div>

                <div className="mpf-directory-chips">
                  {visibleLinks.map((link) => (
                    <button
                      key={link.label}
                      type="button"
                      className="mpf-directory-chip"
                      onClick={() => onSelectDirectoryLink?.(link.label, link.href)}
                    >
                      {link.label}
                    </button>
                  ))}

                  {hasMore && (
                    <button
                      type="button"
                      className="mpf-directory-more"
                      onClick={() => setModalRow({ ...row, allLinks: row.links, activeLinks: filteredLinks })}
                    >
                      + Show more
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <MpfModalWrapper isOpen={Boolean(modalRow)} onClose={() => setModalRow(null)} maxWidth={640}>
        {modalRow && (
          <div>
            <div className="mpf-directory-modal-head">
              <div>
                <span className="mpf-eyebrow" style={{ marginBottom: 4 }}>
                  {selectedCity === 'All Cities' ? 'ALL ACTIVE MARKETS' : selectedCity.toUpperCase()}
                </span>
                <h3 className="mpf-directory-modal-title">{modalRow.title}</h3>
                <p className="mpf-directory-modal-sub">
                  Select a city market below to explore verified listings.
                </p>
              </div>
              <button
                type="button"
                className="mpf-directory-modal-close"
                aria-label="Close cities list"
                onClick={() => setModalRow(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="mpf-directory-modal-grid">
              {modalRow.allLinks.map((link) => (
                <button
                  key={link.label}
                  type="button"
                  className="mpf-directory-chip mpf-directory-chip--modal"
                  onClick={() => {
                    onSelectDirectoryLink?.(link.label, link.href);
                    setModalRow(null);
                  }}
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </MpfModalWrapper>
    </section>
  );
}
