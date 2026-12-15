import { gsap, prefersReducedMotion } from './mpfGsap';

/**
 * Word-level reveal animation built to pair with @/components/Split (.split-word).
 */
export function animateSplitHeading(container, selector = '.split-word') {
  if (!container || prefersReducedMotion()) return;
  const words = container.querySelectorAll(selector);
  if (!words.length) return;

  gsap.from(words, {
    y: 22,
    opacity: 0,
    duration: 0.6,
    stagger: 0.045,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
    scrollTrigger: {
      trigger: container,
      start: 'top 86%',
      once: true,
    },
  });
}
