'use client';

import { useState } from 'react';
import Split from './MpfSplit';
import { DIRECTORY_CITY_TABS, DIRECTORY_ROWS } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateSplitHeading } from '../animations/textAnimations';

export default function ExploreByCitiesSection({ onSelectDirectoryLink }) {
  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [expandedRows, setExpandedRows] = useState({});

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
  }, []);

  const toggleExpand = (rowId) => {
    setExpandedRows((prev) => ({ ...prev, [rowId]: !prev[rowId] }));
  };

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

        <div className="mpf-pill-tabs" style={{ marginTop: 22 }}>
          {DIRECTORY_CITY_TABS.map((city) => {
            const isActive = selectedCity === city;
            return (
              <button
                key={city}
                type="button"
                className={`mpf-pill-tab ${isActive ? 'mpf-pill-tab--active' : ''}`}
                style={{ borderRadius: 10 }}
                onClick={() => setSelectedCity(city)}
              >
                {city}
              </button>
            );
          })}
        </div>

        <div className="mpf-directory-rows">
          {DIRECTORY_ROWS.map((row) => {
            const isExpanded = Boolean(expandedRows[row.id]);
            const filteredLinks =
              selectedCity === 'All Cities'
                ? row.links
                : row.links.filter((l) => l.city === selectedCity);
            const limit = isExpanded ? filteredLinks.length : 4;
            const visibleLinks = filteredLinks.slice(0, limit);
            const hasMore = filteredLinks.length > 4;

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
                      onClick={() => onSelectDirectoryLink?.(link.label)}
                    >
                      {link.label}
                    </button>
                  ))}

                  {hasMore && (
                    <button
                      type="button"
                      className="mpf-directory-more"
                      onClick={() => toggleExpand(row.id)}
                    >
                      {isExpanded ? '− Show less' : '+ Show more'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
