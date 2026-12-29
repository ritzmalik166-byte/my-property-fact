'use client';

import Image from 'next/image';
import { ABOUT_KPI_STATS, aboutAsset } from '../../data/mpfAboutData';
import { gsap } from '../../animations/mpfGsap';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';

function KpiStatIcon({ id }) {
  if (id === 'cities') {
    return (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M16.6663 8.33329C16.6663 13.3333 9.99967 18.3333 9.99967 18.3333C9.99967 18.3333 3.33301 13.3333 3.33301 8.33329C3.33301 4.65386 6.32024 1.66663 9.99967 1.66663C13.6791 1.66663 16.6663 4.65386 16.6663 8.33329Z"
          stroke="currentColor"
          strokeWidth="1.66667"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M7.5 8.33333C7.5 9.71312 8.62021 10.8333 10 10.8333C11.3798 10.8333 12.5 9.71312 12.5 8.33333C12.5 6.95355 11.3798 5.83333 10 5.83333C8.62021 5.83333 7.5 6.95355 7.5 8.33333Z"
          stroke="currentColor"
          strokeWidth="1.66667"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (id === 'builders') {
    return (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M9.99967 18.3333C9.99967 18.3333 16.6663 15 16.6663 9.99996V4.16663L9.99967 1.66663L3.33301 4.16663V9.99996C3.33301 15 9.99967 18.3333 9.99967 18.3333Z"
          stroke="currentColor"
          strokeWidth="1.66667"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M7.5 10L9.16667 11.6667L12.5 8.33333"
          stroke="currentColor"
          strokeWidth="1.66667"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (id === 'projects') {
    return (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M4.9987 1.66663H14.9987C15.9192 1.66663 16.6654 2.41282 16.6654 3.33329V16.6666C16.6654 17.5871 15.9192 18.3333 14.9987 18.3333H4.9987C4.07822 18.3333 3.33203 17.5871 3.33203 16.6666V3.33329C3.33203 2.41282 4.07822 1.66663 4.9987 1.66663Z"
          stroke="currentColor"
          strokeWidth="1.66667"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M7.5 18.3333V15H12.5V18.3333" stroke="currentColor" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M6.66797 5H6.6763" stroke="currentColor" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M13.332 5H13.3404" stroke="currentColor" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M10 5H10.0083" stroke="currentColor" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M10 8.33333H10.0083" stroke="currentColor" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M10 11.6667H10.0083" stroke="currentColor" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M13.332 8.33337H13.3404" stroke="currentColor" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M13.332 11.6666H13.3404" stroke="currentColor" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M6.66797 8.33337H6.6763" stroke="currentColor" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M6.66797 11.6666H6.6763" stroke="currentColor" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M2.5 7.5L10 1.66667L17.5 7.5V16.6667C17.5 17.5871 16.7538 18.3333 15.8333 18.3333H4.16667C3.24619 18.3333 2.5 17.5871 2.5 16.6667V7.5Z"
        stroke="currentColor"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M7.5 18.3333V10H12.5V18.3333" stroke="currentColor" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function AboutTrustStatsSection({ platformStats = null }) {
  const sectionRef = useScrollAnimation((el) => {
    const portraitBox = el.querySelector('.mpf-about-trust__portrait-box');
    const portraitImg = el.querySelector('.mpf-about-trust__portrait-box img');
    const quoteBadge = el.querySelector('.mpf-about-trust__quote-badge');
    const copyItems = el.querySelectorAll(
      '.mpf-about-trust__heading, .mpf-about-trust__intro, .mpf-about-trust__blockquote'
    );
    const kpiGrid = el.querySelector('.mpf-about-kpi-grid');
    const kpiCards = el.querySelectorAll('.mpf-about-kpi-card');

    const topTl = gsap.timeline({
      scrollTrigger: {
        trigger: el,
        start: 'top 78%',
        once: true,
      },
      defaults: { ease: 'power3.out' },
    });

    if (portraitBox) {
      topTl.fromTo(
        portraitBox,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.9,
          ease: 'power3.inOut',
          clearProps: 'clipPath',
        },
        0
      );
    }

    if (portraitImg) {
      topTl.fromTo(
        portraitImg,
        { scale: 1.1 },
        { scale: 1, duration: 1.0, clearProps: 'transform' },
        0
      );
    }

    if (quoteBadge) {
      topTl.fromTo(
        quoteBadge,
        { y: 42, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.38
      );
    }

    if (copyItems.length) {
      topTl.fromTo(
        copyItems,
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          stagger: 0.1,
          clearProps: 'transform,opacity',
        },
        0.1
      );
    }

    if (kpiCards.length) {
      const kpiTl = gsap.timeline({
        scrollTrigger: {
          trigger: kpiGrid || kpiCards[0],
          start: 'top 84%',
          once: true,
        },
      });

      kpiTl.fromTo(
        kpiCards,
        { y: 34, scale: 0.96, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0
      );

      const valueNodes = el.querySelectorAll('.mpf-about-kpi-card__value');
      valueNodes.forEach((node, idx) => {
        const raw = String(node.dataset.target || node.textContent || '').trim();
        const match = raw.match(/[\d,]+/);
        if (!match) return;
        const targetNum = Number.parseInt(match[0].replace(/,/g, ''), 10);
        if (!Number.isFinite(targetNum) || targetNum <= 0) return;

        const prefix = raw.slice(0, match.index);
        const suffix = raw.slice((match.index || 0) + match[0].length);
        const useCommas = match[0].includes(',') || targetNum >= 1000;
        const counterState = { value: 0 };

        node.textContent = `${prefix}0${suffix}`;
        kpiTl.to(
          counterState,
          {
            value: targetNum,
            duration: 1.45,
            ease: 'power2.out',
            onUpdate: () => {
              const current = Math.round(counterState.value);
              const formatted = useCommas
                ? current.toLocaleString('en-IN')
                : String(current);
              node.textContent = `${prefix}${formatted}${suffix}`;
            },
            onComplete: () => {
              node.textContent = raw;
            },
          },
          0.08 + idx * 0.1
        );
      });
    }
  }, [platformStats]);

  const kpiItems = ABOUT_KPI_STATS.map((item) => {
    if (!platformStats) return item;
    if (item.id === 'cities' && platformStats.cities > 0) {
      return { ...item, value: `${platformStats.cities}+` };
    }
    if (item.id === 'builders' && platformStats.builders > 0) {
      return { ...item, value: `${platformStats.builders}+` };
    }
    if (item.id === 'projects' && platformStats.projects > 0) {
      return { ...item, value: `${platformStats.projects.toLocaleString('en-IN')}+` };
    }
    return item;
  });

  return (
    <section ref={sectionRef} className="mpf-about-trust">
      <div className="mpf-about-inner">
        <div className="mpf-about-trust__top">
          <div className="mpf-about-trust__media mpf-about-trust-anim">
            <div className="mpf-about-trust__portrait-box">
              <Image
                src={aboutAsset('why-trust-portrait.png')}
                alt="Buyer reviewing verified real estate research on My Property Fact"
                width={511}
                height={360}
                sizes="(max-width: 960px) 100vw, 511px"
                loading="lazy"
                quality={75}
              />
            </div>
            <div className="mpf-about-trust__quote-badge">
              <p className="mpf-about-trust__quote-badge-title">
                &ldquo;Simplifying every property decision&rdquo;
              </p>
              <p className="mpf-about-trust__quote-badge-sub">
                My Property Fact &bull; Buyer-First Platform
              </p>
            </div>
          </div>

          <div className="mpf-about-trust__copy mpf-about-trust-anim">
            <div>
              <h2 className="mpf-about-trust__heading">Why Trust My Property Fact?</h2>
              <p className="mpf-about-trust__intro">
                Welcome to My Property Fact (MPF), India&apos;s buyer-first real estate platform,
                built to make property decisions simpler, smarter, and more transparent. We combine
                verified data, on-ground research, and easy-to-understand insights to help you buy,
                rent, or invest with confidence.
              </p>
            </div>

            <blockquote className="mpf-about-trust__blockquote">
              &ldquo;From our proprietary LOCATE Score to clear guidance on carpet area, approvals,
              GST, and stamp duty, we simplify complex real estate information so you can make
              informed decisions — whether you&apos;re looking for apartments, villas, plots,
              farmhouses, office spaces, or commercial properties.&rdquo;
            </blockquote>
          </div>
        </div>

        <div className="mpf-about-kpi-grid">
          {kpiItems.map((item) => (
            <article key={item.id} className="mpf-about-kpi-card" tabIndex={0}>
              <div className="mpf-about-kpi-card__top">
                <div className="mpf-about-kpi-card__icon-box" aria-hidden="true">
                  <KpiStatIcon id={item.id} />
                </div>
                <span className="mpf-about-kpi-card__badge">{item.badge}</span>
              </div>
              <div className="mpf-about-kpi-card__value" data-target={item.value}>
                {item.value}
              </div>
              <div className="mpf-about-kpi-card__title">{item.title}</div>
              <div className="mpf-about-kpi-card__subtitle">{item.subtitle}</div>
              <div className="mpf-about-kpi-card__divider" aria-hidden="true" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
