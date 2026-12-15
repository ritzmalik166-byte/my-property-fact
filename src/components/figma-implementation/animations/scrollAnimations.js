import { gsap, prefersReducedMotion } from './mpfGsap';

/**
 * High-craft staggered entrance for cards, media tiles, and feature boxes.
 */
export function animateSectionCards(container, selector = '.mpf-anim-card', stagger = 0.07) {
  if (!container || prefersReducedMotion()) return;
  const targets = container.querySelectorAll(selector);
  if (!targets.length) return;

  gsap.from(targets, {
    y: 34,
    scale: 0.96,
    opacity: 0,
    duration: 0.72,
    stagger: { amount: Math.min(0.48, targets.length * stagger), from: 'start' },
    ease: 'power3.out',
    clearProps: 'transform,opacity',
    scrollTrigger: {
      trigger: container,
      start: 'top 84%',
      once: true,
    },
  });
}

/**
 * Staggers section eyebrow + subtitle + action button cleanly.
 */
export function animateSectionHeader(container) {
  if (!container || prefersReducedMotion()) return;
  const items = container.querySelectorAll('.mpf-eyebrow, .mpf-section-subtitle, .mpf-view-all-link');
  if (!items.length) return;

  gsap.from(items, {
    y: 18,
    opacity: 0,
    duration: 0.58,
    stagger: 0.06,
    ease: 'power2.out',
    clearProps: 'transform,opacity',
    scrollTrigger: {
      trigger: container,
      start: 'top 86%',
      once: true,
    },
  });
}

/**
 * Honeycomb entrance for the Top Developers 3-row hexagon wings + central crest.
 */
export function animateDeveloperHoneycomb(container) {
  if (!container || prefersReducedMotion()) return;

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: container,
      start: 'top 80%',
      once: true,
    },
  });

  tl.from('.mpf-hex-center', {
    scale: 0.72,
    rotation: -6,
    opacity: 0,
    duration: 0.75,
    ease: 'back.out(1.6)',
    clearProps: 'transform,opacity',
  }).from(
    '.mpf-hex-item',
    {
      scale: 0.8,
      y: 22,
      opacity: 0,
      duration: 0.56,
      stagger: { amount: 0.55, from: 'center' },
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    },
    '-=0.45'
  );
}

/**
 * Animates the interactive callout pins + visual frame over the tools section.
 */
export function animateToolCalloutPins(container) {
  if (!container || prefersReducedMotion()) return;
  const visual = container.querySelector('.mpf-tools-visual');
  const pins = container.querySelectorAll('.mpf-tool-pin');

  if (visual) {
    gsap.from(visual, {
      scale: 0.95,
      y: 28,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: container,
        start: 'top 80%',
        once: true,
      },
    });
  }

  if (pins.length) {
    gsap.from(pins, {
      y: 22,
      opacity: 0,
      scale: 0.88,
      duration: 0.6,
      stagger: 0.11,
      delay: 0.18,
      ease: 'back.out(1.4)',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: container,
        start: 'top 80%',
        once: true,
      },
    });
  }
}

/**
 * Subtle continuous scrub parallax for full-bleed architectural banners.
 */
export function animateBannerParallax(container, imgSelector) {
  if (!container || prefersReducedMotion()) return;
  const img = container.querySelector(imgSelector);
  if (!img) return;

  gsap.fromTo(
    img,
    { yPercent: -6, scale: 1.08 },
    {
      yPercent: 6,
      scale: 1.08,
      ease: 'none',
      scrollTrigger: {
        trigger: container,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    }
  );
}

/**
 * Smooth vertical divider & star rating reveal for Testimonials & directory rows.
 */
export function animateRowsStagger(container, rowSelector) {
  if (!container || prefersReducedMotion()) return;
  const rows = container.querySelectorAll(rowSelector);
  if (!rows.length) return;

  gsap.from(rows, {
    x: -18,
    opacity: 0,
    duration: 0.55,
    stagger: 0.08,
    ease: 'power2.out',
    clearProps: 'transform,opacity',
    scrollTrigger: {
      trigger: container,
      start: 'top 84%',
      once: true,
    },
  });
}
