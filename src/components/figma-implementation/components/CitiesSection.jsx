'use client';

import { useRef } from 'react';
import Split from './MpfSplit';
import MpfScrollNav from './MpfScrollNav';
import { CITIES, asset } from '../data/mpfData';
import { getSafeOptimizedImageProps } from '@/lib/optimizedImage';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function CitiesSection({ cities = CITIES, onSelectCity }) {
  const scrollRef = useRef(null);
  const list = cities?.length ? cities : CITIES;

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionHeader(el);
    animateSectionCards(el, '.mpf-city-card', 0.055);
  }, []);

  return (
    <section ref={sectionRef} className="mpf-cities" id="cities">
      <div className="mpf-container">
        <div className="mpf-section-header">
          <div>
            <Split
              as="h2"
              text="Find Your Dream Property In"
              by="words"
              className="mpf-section-title"
            />
            <Split
              as="p"
              text="The City You Are Searching In"
              by="words"
              className="mpf-section-title"
            />
          </div>

          <a href="#explore-by-cities" className="mpf-view-all-link">
            <span>View all properties</span>
            <span className="mpf-circle-arrow" aria-hidden="true">
              <img src={asset('5484f5dc146402d0.svg')} alt="" width={13} height={13} />
            </span>
          </a>
        </div>

        <div ref={scrollRef} className="mpf-cities-grid mpf-mobile-hscroll">
          {list.map((city) => (
            <button
              key={city.name}
              type="button"
              className="mpf-city-card"
              onClick={() => onSelectCity?.(city.name, city)}
            >
              <img
                {...getSafeOptimizedImageProps({
                  src: city.image,
                  width: 520,
                  height: 600,
                  alt: `${city.name} real estate`,
                  sizes: '(max-width: 767px) 260px, 240px',
                  quality: 70,
                })}
                alt={`${city.name} real estate`}
                loading="lazy"
                decoding="async"
              />
              <div className="mpf-city-scrim" aria-hidden="true" />
              <div className="mpf-city-content">
                <div>
                  <h3 className="mpf-city-name">{city.name}</h3>
                  <p className="mpf-city-count">{city.count}</p>
                </div>
                <span className="mpf-city-arrow" aria-hidden="true">
                  <img src={asset('284b9514f10232d1.svg')} alt="" width={12} height={12} />
                </span>
              </div>
            </button>
          ))}
        </div>
        <MpfScrollNav contained scrollRef={scrollRef} step={290} label="Cities" mobileOnly />
      </div>
    </section>
  );
}
