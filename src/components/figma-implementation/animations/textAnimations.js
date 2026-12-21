import { gsap, prefersReducedMotion } from './mpfGsap';

/**
 * Word-level masked reveal animation built to pair with MpfSplit (.split-word).
 */
export function animateSplitHeading(container, selector = '.split-word') {
  if (!container || prefersReducedMotion()) return;
  const words = container.querySelectorAll(selector);
  if (!words.length) return;

  gsap.from(words, {
    y: 26,
    opacity: 0,
    rotateX: 16,
    duration: 0.66,
    stagger: 0.042,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
    scrollTrigger: {
      trigger: container,
      start: 'top 87%',
      once: true,
    },
  });
}
