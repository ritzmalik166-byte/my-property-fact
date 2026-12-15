'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import {
  HERO_TABS,
  HERO_LOCATIONS,
  HERO_PROPERTY_TYPES,
  HERO_BUDGETS,
  asset,
} from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { runHeroAnimations } from '../animations/heroAnimations';

export default function HeroSection({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchSubmit,
  onOpenContact,
  onOpenPostProperty,
  onOpenProfile,
  onOpenChatbot,
  savedCount,
}) {
  const [activeTabId, setActiveTabId] = useState('all');
  const [location, setLocation] = useState(HERO_LOCATIONS[0]);
  const [propertyType, setPropertyType] = useState(HERO_PROPERTY_TYPES[0]);
  const [budget, setBudget] = useState(HERO_BUDGETS[0]);
  const [localQuery, setLocalQuery] = useState(searchQuery || '');

  const heroRef = useScrollAnimation((el) => runHeroAnimations(el), []);

  const handleTabClick = (tab) => {
    setActiveTabId(tab.id);
    if (onSelectCategory) onSelectCategory(tab.filter);
  };

  const handleSearchForm = (e) => {
    e.preventDefault();
    onSearchSubmit({
      query: localQuery.trim(),
      location,
      propertyType,
      budget,
      category: selectedCategory,
    });
    const exploreEl = document.getElementById('explore-projects');
    if (exploreEl) exploreEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section ref={heroRef} className="mpf-hero" id="mpf-hero">
      <div className="mpf-hero-bg" aria-hidden="true">
        <img
          src={asset('bbe9dd4f8aa094ad.png')}
          alt=""
          className="mpf-hero-bg-img"
        />
        <div className="mpf-hero-scrim" />
      </div>

      <Navbar
        onPostProperty={onOpenPostProperty}
        onOpenContact={onOpenContact}
        onOpenProfile={onOpenProfile}
        savedCount={savedCount}
      />

      <div className="mpf-hero-search-wrap">
        <div className="mpf-container">
          <form className="mpf-hero-search-card" onSubmit={handleSearchForm}>
            <div className="mpf-hero-search-top mpf-hero-stagger">
              <div className="mpf-hero-tabs" role="tablist" aria-label="Property Categories">
                {HERO_TABS.map((tab) => {
                  const isActive = activeTabId === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`mpf-hero-tab ${isActive ? 'mpf-hero-tab--active' : ''}`}
                      onClick={() => handleTabClick(tab)}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="mpf-hero-tab-bg"
                          style={{
                            position: 'absolute',
                            inset: 0,
                            borderRadius: 999,
                            background: '#12382c',
                            zIndex: 0,
                          }}
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        />
                      )}
                      <span style={{ position: 'relative', zIndex: 1 }}>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mpf-rera-badge">
                <img src={asset('9442316a4fff6112.svg')} alt="" width={18} height={18} />
                <span>
                  <strong>RERA check:</strong> registration number on every project
                </span>
              </div>
            </div>

            <div className="mpf-hero-filters-row mpf-hero-stagger">
              <label className="mpf-select-box">
                <span className="mpf-select-label">Location</span>
                <select
                  className="mpf-select-control"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                >
                  {HERO_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </label>

              <label className="mpf-select-box">
                <span className="mpf-select-label">Property Type</span>
                <select
                  className="mpf-select-control"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                >
                  {HERO_PROPERTY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>

              <label className="mpf-select-box">
                <span className="mpf-select-label">Budget</span>
                <select
                  className="mpf-select-control"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                >
                  {HERO_BUDGETS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                className="mpf-quick-action-btn"
                onClick={() => onOpenContact('Book Site Visit')}
              >
                <img src={asset('a766225bc7b1e5ed.svg')} alt="" width={18} height={18} />
                <span>Book Site Visit</span>
              </button>

              <button
                type="button"
                className="mpf-quick-action-btn"
                onClick={() => onOpenContact('Talk to Expert')}
              >
                <img src={asset('d71dd31271f9060d.svg')} alt="" width={18} height={18} />
                <span>Talk to Expert</span>
              </button>
            </div>

            <div className="mpf-hero-search-row mpf-hero-stagger">
              <div className="mpf-search-input-wrap">
                <img src={asset('d636148a6873d915.svg')} alt="" width={18} height={18} />
                <input
                  type="search"
                  value={localQuery}
                  onChange={(e) => setLocalQuery(e.target.value)}
                  placeholder="Search projects, builders, cities..."
                  aria-label="Search projects, builders, cities"
                />
              </div>

              <button type="submit" className="mpf-search-submit-btn">
                <img src={asset('368f4f2177f93347.svg')} alt="" width={17} height={17} />
                <span>Search</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      <button
        type="button"
        className="mpf-hero-chatbot"
        aria-label="Open My Property Fact AI Assistant"
        onClick={onOpenChatbot}
      >
        <img src={asset('169e8b75a45c575a.png')} alt="AI Property Assistant" width={78} height={78} />
      </button>
    </section>
  );
}
