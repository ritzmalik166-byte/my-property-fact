'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Split from './MpfSplit';
import { TESTIMONIALS, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function TestimonialsSection({ testimonials = TESTIMONIALS }) {
  const list = testimonials?.length ? testimonials : TESTIMONIALS;
  const pageSize = 3;
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  const [page, setPage] = useState(0);

  const visibleItems = list.slice(page * pageSize, page * pageSize + pageSize);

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

          {totalPages > 1 && (
            <div className="mpf-scroll-nav" aria-label="Testimonials navigation" style={{ marginTop: 0 }}>
              <button
                type="button"
                className="mpf-scroll-nav-btn"
                aria-label="Previous client stories"
                onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="mpf-scroll-nav-btn"
                aria-label="Next client stories"
                onClick={() => setPage((p) => (p + 1) % totalPages)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>

        <div className="mpf-testimonials-grid">
          <div className="mpf-rating-summary">
            <div className="mpf-rating-score">4.8</div>
            <div className="mpf-rating-stars" aria-label="4.8 out of 5 stars">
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
            <div className="mpf-rating-count">500+ Reviews</div>
          </div>

          {visibleItems.map((item) => (
            <article key={item.id || item.name} className="mpf-testimonial-col">
              <img
                src={asset('8ada0da5cf4f3e30.svg')}
                alt=""
                aria-hidden="true"
                className="mpf-testimonial-divider"
              />
              <p className="mpf-testimonial-quote">{item.quote}</p>
              <div className="mpf-testimonial-author">
                <span
                  className="mpf-testimonial-avatar"
                  style={{ backgroundColor: item.avatarColor || '#12382c' }}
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
    </section>
  );
}
