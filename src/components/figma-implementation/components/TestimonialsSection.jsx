'use client';

import { useRef } from 'react';
import Split from './MpfSplit';
import MpfScrollNav from './MpfScrollNav';
import { TESTIMONIALS, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function TestimonialsSection({ testimonials = TESTIMONIALS }) {
  const scrollRef = useRef(null);
  const list = testimonials?.length ? testimonials : TESTIMONIALS;

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionHeader(el);
    animateSectionCards(el, '.mpf-testimonial-col', 0.08);
    animateSectionCards(el, '.mpf-rating-summary', 0.05);
  }, []);

  return (
    <section ref={sectionRef} className="mpf-testimonials" id="testimonials">
      <div className="mpf-container">
        <div className="mpf-section-header">
          <div>
            <Split
              as="h2"
              text="My Client's Stories"
              by="words"
              className="mpf-section-title"
            />
            <p className="mpf-section-subtitle" style={{ maxWidth: 500 }}>
              With the right help and insight in the market, buying my home became so easy and effortless.
            </p>
          </div>
        </div>

        <div className="mpf-testimonials-layout">
          <div className="mpf-rating-summary">
            <div className="mpf-rating-score">4.8</div>
            <div className="mpf-rating-stars" aria-label="Verified buyer stories">
              {Array.from({ length: 5 }).map((_, i) => (
                <img
                  key={i}
                  src={asset('b5f10c662fb7e539.svg')}
                  alt=""
                  width={22}
                  height={22}
                />
              ))}
            </div>
            <div className="mpf-rating-count">500+ Client Stories</div>

          </div>

          <div className="mpf-testimonials-scroll-wrap">
            <div
              ref={scrollRef}
              className="mpf-testimonials-track"
              role="list"
              aria-label="Client testimonials"
            >
              {list.map((item) => (
                <article
                  key={item.id || item.name}
                  className="mpf-testimonial-col"
                  role="listitem"
                >
                  <p className="mpf-testimonial-quote">{item.quote}</p>
                  <div className="mpf-testimonial-author">
                    <span
                      className="mpf-testimonial-avatar"
                      style={{ backgroundColor: item.avatarColor || 'var(--mpf-green)' }}
                      title={item.email || item.name}
                      aria-hidden="true"
                    >
                      {(item.email || item.name).trim().charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <div className="mpf-testimonial-author-name">{item.name}</div>
                      <div className="mpf-testimonial-author-proj">{item.project}</div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>

        <MpfScrollNav
          contained
          scrollRef={scrollRef}
          step={340}
          label="Client stories"
          watchKey={list.length}
        />
      </div>
    </section>
  );
}
