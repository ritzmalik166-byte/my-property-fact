import { gsap, prefersReducedMotion } from './mpfGsap';

/**
 * Smooth bottom-to-top reveal for section headings paired with MpfSplit (.split-word).
 */
export function animateSplitHeading(container, selector = '.split-word') {
  if (!container || prefersReducedMotion()) return;
  const words = container.querySelectorAll(selector);
  if (!words.length) return;

  const amount = words.length > 1 ? Math.min(0.14, words.length * 0.025) : 0;

  gsap.fromTo(
    words,
    {
      y: 24,
      opacity: 0,
      transition: 'none',
      willChange: 'transform, opacity',
    },
    {
      y: 0,
      opacity: 1,
      duration: 0.82,
      stagger: amount ? { amount, from: 'start' } : 0,
      ease: 'power3.out',
      force3D: true,
      clearProps: 'transform,opacity,transition,willChange',
      scrollTrigger: {
        trigger: container,
        start: 'top 93%',
        once: true,
        fastScrollEnd: true,
      },
    }
  );
}
