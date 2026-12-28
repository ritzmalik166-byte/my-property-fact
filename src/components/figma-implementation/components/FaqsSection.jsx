'use client';

import { useState } from 'react';
import Link from 'next/link';
import Split from './MpfSplit';
import { FAQ_TOPICS, asset } from '../data/mpfData';
import { HOME_FAQ_ITEMS } from '@/app/(home)/components/home/noida-projects/homeFaqItems';
import { MpfAccordionBody } from './MpfMotion';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader, animateRowsStagger } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

function resolveFaqTopic(faq) {
  const blob = `${faq?.question || ''} ${faq?.answer || ''}`.toLowerCase();
  if (/loan|emi|budget/.test(blob)) return 'Home Loans';
  if (/compare|started|locate/.test(blob)) return 'Platform Tools';
  return 'Buying & RERA';
}

const REAL_HOME_FAQS = HOME_FAQ_ITEMS.map((item) => ({
  ...item,
  topic: resolveFaqTopic(item),
}));

export default function FaqsSection() {
  const [selectedTopic, setSelectedTopic] = useState('All Topics');
  const [openFaqId, setOpenFaqId] = useState(REAL_HOME_FAQS[0]?.id || 'faq-1');

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionHeader(el);
    animateSectionCards(el, '.mpf-faq-advisory-card', 0.1);
    animateRowsStagger(el, '.mpf-faq-item');
  }, []);

  const visibleFaqs =
    selectedTopic === 'All Topics'
      ? REAL_HOME_FAQS
      : REAL_HOME_FAQS.filter((item) => item.topic === selectedTopic);

  return (
    <section ref={sectionRef} className="mpf-faqs" id="faqs">
      <div className="mpf-container">
        <div className="mpf-faqs-layout">
          <div>
            <p className="mpf-eyebrow" style={{ letterSpacing: '1.1px', textTransform: 'none' }}>
              FAQs
            </p>
            <Split as="h2" text="Ask Us Anything" by="words" className="mpf-section-title" />

            <div className="mpf-pill-tabs" style={{ marginTop: 18 }}>
              {FAQ_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  className={`mpf-pill-tab ${
                    selectedTopic === topic ? 'mpf-pill-tab--active' : ''
                  }`}
                  style={{ height: 34, fontSize: 12, paddingInline: 14 }}
                  onClick={() => setSelectedTopic(topic)}
                >
                  {topic}
                </button>
              ))}
            </div>

            <div className="mpf-faq-advisory-card">
              <h3 className="mpf-faq-advisory-title">Still have a specific question?</h3>
              <p className="mpf-faq-advisory-text">
                Speak with a verified property advisor for unbiased guidance on any project or locality.
              </p>
              <Link href="/mpf/contact" className="mpf-faq-contact-btn">
                Contact Us
              </Link>
              <div className="mpf-faq-email">social@mypropertyfact.com</div>
            </div>
          </div>

          <div className="mpf-faq-list">
            {visibleFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="mpf-faq-item">
                  <button
                    type="button"
                    className="mpf-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  >
                    <span className="mpf-faq-q">{faq.question}</span>
                    <span
                      className={`mpf-faq-toggle ${isOpen ? 'mpf-faq-toggle--open' : ''}`}
                      aria-hidden="true"
                    >
                      <img
                        src={asset(isOpen ? '7fafebf1d9956d68.svg' : '1edafb70dde30278.svg')}
                        alt=""
                        width={16}
                        height={16}
                      />
                    </span>
                  </button>

                  <MpfAccordionBody isOpen={isOpen}>
                    <div className="mpf-faq-answer-wrap">
                      <p className="mpf-faq-answer">{faq.answer}</p>
                    </div>
                  </MpfAccordionBody>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
