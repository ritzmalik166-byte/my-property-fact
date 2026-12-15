import { gsap, prefersReducedMotion } from './mpfGsap';

/**
 * Staggers cards or badges into view cleanly when a section scrolls into the viewport.
 */
export function animateSectionCards(container, selector = '.mpf-anim-card', stagger = 0.08) {
  if (!container || prefersReducedMotion()) return;
  const targets = container.querySelectorAll(selector);
  if (!targets.length) return;

  gsap.from(targets, {
    y: 28,
    opacity: 0,
    duration: 0.65,
    stagger,
    ease: 'power2.out',
    clearProps: 'transform,opacity',
    scrollTrigger: {
      trigger: container,
      start: 'top 84%',
      once: true,
    },
  });
}

/**
 * Honeycomb entrance for the Top Developers hexagon cluster.
 */
export function animateDeveloperHoneycomb(container) {
  if (!container || prefersReducedMotion()) return;

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: container,
      start: 'top 82%',
      once: true,
    },
  });

  tl.from('.mpf-hex-center', {
    scale: 0.8,
    opacity: 0,
    duration: 0.65,
    ease: 'back.out(1.4)',
    clearProps: 'transform,opacity',
  }).from(
    '.mpf-hex-item',
    {
      scale: 0.85,
      y: 16,
      opacity: 0,
      duration: 0.5,
      stagger: { amount: 0.45, from: 'center' },
      ease: 'power2.out',
      clearProps: 'transform,opacity',
    },
    '-=0.35'
  );
}

/**
 * Animates the interactive pins over the tools illustration.
 */
export function animateToolCalloutPins(container) {
  if (!container || prefersReducedMotion()) return;
  const pins = container.querySelectorAll('.mpf-tool-pin');
  if (!pins.length) return;

  gsap.from(pins, {
    y: 18,
    opacity: 0,
    scale: 0.92,
    duration: 0.55,
    stagger: 0.1,
    ease: 'power2.out',
    clearProps: 'transform,opacity',
    scrollTrigger: {
      trigger: container,
      start: 'top 80%',
      once: true,
    },
  });
}
