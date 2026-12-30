'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '../Navbar';
import Split from '../MpfSplit';
import MpfSubpageShell from './MpfSubpageShell';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { gsap, prefersReducedMotion } from '../../animations/mpfGsap';
import { animateSectionCards, animateStaggerElements } from '../../animations/scrollAnimations';
import { animateMaskedHeadline, animateParagraphStagger, animateSplitHeading } from '../../animations/textAnimations';
import '../../styles/mpf-privacy-join.css';

const PRIVACY_META_ITEMS = [
  { label: 'LAST UPDATED', value: '11 November 2025' },
  { label: 'LEGAL ENTITY', value: 'My Property Fact (MPF)' },
  { label: 'EFFECTIVE DATE', value: '11 November 2025' },
  { label: 'COVERAGE', value: 'mypropertyfact.in and related channels' },
];

export default function MpfPrivacyPolicyClient({
  sections = [],
  directoryRows,
}) {
  const [activeId, setActiveId] = useState(sections[0]?.id || '1');
  const [modalState, setModalState] = useState(null);

  const pageRef = useScrollAnimation((el) => {
    animateSplitHeading(el, '.mpf-pp-hero__title .split-word', { immediate: true, duration: 0.8 });
    animateParagraphStagger(
      el,
      '.mpf-pp-hero .mpf-sub-hero__breadcrumb, .mpf-pp-hero__kicker, .mpf-pp-hero__subtitle',
      { y: 14, immediate: true, delay: 0.08, stagger: 0.06 }
    );
    animateStaggerElements(el, '.mpf-pp-hero__float, .mpf-pp-hero__sparkle', {
      y: 12,
      scale: 0.88,
      stagger: 0.07,
      duration: 0.65,
      immediate: true,
    });
    animateSectionCards(el, '.mpf-pp-meta-card', 0, {
      y: 28,
      duration: 0.78,
      immediate: true,
    });

    const quickSec = el.querySelector('.mpf-pp-quick-wrap');
    if (quickSec) {
      animateMaskedHeadline(quickSec, '.mpf-pp-quick-title');
      animateStaggerElements(quickSec, '.mpf-pp-quick-pill', {
        y: 14,
        stagger: 0.035,
        duration: 0.55,
      });
    }

    const articleRows = el.querySelectorAll('.mpf-pp-article');
    articleRows.forEach((row) => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        row,
        { y: 22, opacity: 0, willChange: 'transform, opacity' },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          ease: 'power3.out',
          clearProps: 'transform,opacity,willChange',
          scrollTrigger: {
            trigger: row,
            start: 'top 92%',
            once: true,
            fastScrollEnd: true,
          },
        }
      );
    });

    const ctaEl = el.querySelector('.mpf-pp-cta');
    if (ctaEl) {
      animateSectionCards(ctaEl.parentElement, '.mpf-pp-cta', 0, { y: 26, duration: 0.78 });
    }
  }, [sections.length]);

  useEffect(() => {
    if (!sections.length) return undefined;
    const handleScroll = () => {
      let current = sections[0]?.id || '1';
      for (const sec of sections) {
        const node = document.getElementById(`privacy-section-${sec.id}`);
        if (node && node.getBoundingClientRect().top <= 160) {
          current = sec.id;
        }
      }
      setActiveId((prev) => (prev === current ? prev : current));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [sections]);

  const handleJump = (e, id) => {
    e.preventDefault();
    setActiveId(id);
    const target = document.getElementById(`privacy-section-${id}`);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <MpfSubpageShell
      modalState={modalState}
      onCloseModal={() => setModalState(null)}
      directoryRows={directoryRows}
    >
      <div ref={pageRef} className="mpf-pp-page">
        {/* Hero */}
        <section className="mpf-pp-hero" aria-label="Privacy Policy header">
          <div className="mpf-pp-hero__ambient" aria-hidden="true">
            <div className="mpf-pp-hero__radial" />
            <div className="mpf-pp-hero__blur" />
          </div>

          <div className="mpf-sub-hero__nav">
            <Navbar
              onPostProperty={() => setModalState({ type: 'post', title: 'Post Your Property' })}
              onOpenContact={(title) => setModalState({ type: 'lead', title })}
              onOpenProfile={() => setModalState({ type: 'profile', title: 'Your Saved Shortlist' })}
            />
          </div>

          <div className="mpf-pp-hero__inner">
            <div className="mpf-pp-hero__float mpf-pp-hero__float--tl" aria-hidden="true">
              <img
                src="/figma-implementation/assets/pages/privacy-hero-shield.svg"
                alt=""
                width={20}
                height={20}
              />
            </div>
            <div className="mpf-pp-hero__float mpf-pp-hero__float--bl" aria-hidden="true">
              <img
                src="/figma-implementation/assets/pages/privacy-hero-lock.svg"
                alt=""
                width={16}
                height={16}
              />
            </div>
            <div className="mpf-pp-hero__float mpf-pp-hero__float--tr" aria-hidden="true">
              <img
                src="/figma-implementation/assets/pages/privacy-hero-user.svg"
                alt=""
                width={20}
                height={20}
              />
            </div>
            <div className="mpf-pp-hero__float mpf-pp-hero__float--br" aria-hidden="true">
              <img
                src="/figma-implementation/assets/pages/privacy-hero-doc.svg"
                alt=""
                width={20}
                height={20}
              />
            </div>

            <div className="mpf-pp-hero__sparkle mpf-pp-hero__sparkle--left" aria-hidden="true">
              <img
                src="/figma-implementation/assets/calculators/sparkle-left.svg"
                alt=""
                width={24}
                height={24}
              />
            </div>
            <div className="mpf-pp-hero__sparkle mpf-pp-hero__sparkle--right" aria-hidden="true">
              <img
                src="/figma-implementation/assets/calculators/sparkle-right.svg"
                alt=""
                width={24}
                height={24}
              />
            </div>

            <nav className="mpf-sub-hero__breadcrumb" aria-label="Breadcrumb">
              <Link href="/mpf">Home</Link>
              <span className="mpf-sub-hero__breadcrumb-sep" aria-hidden="true">
                &gt;
              </span>
              <span className="mpf-sub-hero__breadcrumb-current">Privacy Policy</span>
            </nav>

            <Split as="h1" text="Privacy Policy" by="words" className="mpf-pp-hero__title" />
            <h2 className="mpf-pp-hero__kicker">Your privacy matters to us</h2>
            <p className="mpf-pp-hero__subtitle">
              This page explains how My Property Fact collects, uses, and protects your personal
              information when you interact with our platform.
            </p>
          </div>
        </section>

        {/* Main Content Band */}
        <main className="mpf-pp-main">
          {/* 4-Column Metadata Card */}
          <div className="mpf-pp-meta-card" role="region" aria-label="Policy metadata">
            {PRIVACY_META_ITEMS.map((item) => (
              <div key={item.label} className="mpf-pp-meta-cell">
                <span className="mpf-pp-meta-label">
                  <span className="mpf-pp-meta-dot" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                <span className="mpf-pp-meta-val">{item.value}</span>
              </div>
            ))}
          </div>

          {/* Quick Jump */}
          <section className="mpf-pp-quick-wrap" aria-label="Quick jump navigation">
            <div className="mpf-pp-quick-head">
              <h2 className="mpf-pp-quick-title">Quick jump</h2>
              <p className="mpf-pp-quick-sub">Select a topic to jump directly to that section.</p>
            </div>

            <nav className="mpf-pp-quick-pills" aria-label="Privacy sections">
              {sections.map((section) => {
                const isActive = activeId === section.id;
                return (
                  <a
                    key={section.id}
                    href={`#privacy-section-${section.id}`}
                    className={`mpf-pp-quick-pill ${isActive ? 'is-active' : ''}`}
                    onClick={(e) => handleJump(e, section.id)}
                  >
                    <span className="mpf-pp-quick-pill__num">{section.id}.</span>
                    <span>{section.title}</span>
                  </a>
                );
              })}
            </nav>
          </section>

          {/* 10-Section Unified Legal Ledger */}
          <section className="mpf-pp-ledger" aria-label="Privacy Policy clauses">
            {sections.map((section) => {
              const hasEmail = section.content.includes('social@mypropertyfact.com');
              const parts = hasEmail
                ? section.content.split('social@mypropertyfact.com')
                : [section.content];
              return (
                <article
                  key={section.id}
                  id={`privacy-section-${section.id}`}
                  className="mpf-pp-article"
                >
                  <div className="mpf-pp-article__left">
                    <span className="mpf-pp-article__badge">{section.id}</span>
                    <h2 className="mpf-pp-article__title">{section.title}</h2>
                  </div>

                  <div>
                    <p className="mpf-pp-article__body">
                      {hasEmail ? (
                        <>
                          {parts[0]}
                          <a
                            href="mailto:social@mypropertyfact.com"
                            className="mpf-pp-article__mail"
                          >
                            social@mypropertyfact.com
                          </a>
                          {parts[1]}
                        </>
                      ) : (
                        section.content
                      )}
                    </p>
                  </div>
                </article>
              );
            })}
          </section>

          {/* Bottom Support CTA */}
          <section className="mpf-pp-cta" aria-labelledby="mpf-pp-cta-heading">
            <div className="mpf-pp-cta__copy">
              <h2 id="mpf-pp-cta-heading" className="mpf-pp-cta__title">
                Need help with your privacy request?
              </h2>
              <p className="mpf-pp-cta__text">
                Write to us for access, correction, deletion, consent withdrawal, or grievance
                support. Our team will respond as per applicable timelines.
              </p>
            </div>

            <a href="mailto:social@mypropertyfact.com" className="mpf-pp-cta__btn">
              <span>social@mypropertyfact.com</span>
              <img
                src="/figma-implementation/assets/pages/privacy-cta-arrow.svg"
                alt=""
                width={16}
                height={16}
              />
            </a>
          </section>
        </main>
      </div>
    </MpfSubpageShell>
  );
}
