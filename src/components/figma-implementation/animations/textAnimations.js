import { gsap, prefersReducedMotion } from './mpfGsap';

const TEXT_EASE = 'power3.out';

/**
 * Architectural word-mask reveal for headings built with <Split /> (.split-word).
 * Words rise from behind the .split-line overflow boundary so text appears to emerge cleanly.
 */
export function animateSplitHeading(
  container,
  selector = '.split-word',
  {
    duration = 0.86,
    staggerAmount = 0.18,
    yPercent = 108,
    start = 'top 92%',
    immediate = false,
    delay = 0,
  } = {}
) {
  if (!container || prefersReducedMotion()) return;
  const words = container.querySelectorAll(selector);
  if (!words.length) return;

  const amount =
    words.length > 1 ? Math.min(staggerAmount, words.length * 0.032) : 0;

  const toVars = {
    yPercent: 0,
    opacity: 1,
    duration,
    delay,
    stagger: amount ? { amount, from: 'start' } : 0,
    ease: TEXT_EASE,
    force3D: true,
    clearProps: 'transform,opacity,transition,willChange',
  };

  if (!immediate) {
    toVars.scrollTrigger = {
      trigger: container,
      start,
      once: true,
      fastScrollEnd: true,
    };
  }

  gsap.fromTo(
    words,
    {
      yPercent,
      opacity: 0,
      transition: 'none',
      willChange: 'transform, opacity',
    },
    toVars
  );
}

/**
 * Selective character stagger reveal for showcase headings (<Split by="chars" />).
 */
export function animateHeadingChars(
  container,
  selector = '.split-char',
  {
    duration = 0.72,
    staggerAmount = 0.24,
    start = 'top 92%',
    immediate = false,
    delay = 0,
  } = {}
) {
  if (!container || prefersReducedMotion()) return;
  const chars = container.querySelectorAll(selector);
  if (!chars.length) return;

  const amount = chars.length > 1 ? Math.min(staggerAmount, chars.length * 0.016) : 0;
  const toVars = {
    yPercent: 0,
    opacity: 1,
    duration,
    delay,
    stagger: amount ? { amount, from: 'start' } : 0,
    ease: TEXT_EASE,
    force3D: true,
    clearProps: 'transform,opacity,transition,willChange',
  };

  if (!immediate) {
    toVars.scrollTrigger = {
      trigger: container,
      start,
      once: true,
      fastScrollEnd: true,
    };
  }

  gsap.fromTo(
    chars,
    {
      yPercent: 105,
      opacity: 0,
      transition: 'none',
      willChange: 'transform, opacity',
    },
    toVars
  );
}

/**
 * Clip-path line reveal for plain headings (h1/h2/h3 without <Split /> markup).
 */
export function animateMaskedHeadline(
  container,
  selector,
  {
    duration = 0.88,
    stagger = 0.07,
    y = 20,
    start = 'top 92%',
    immediate = false,
    delay = 0,
  } = {}
) {
  if (!container || prefersReducedMotion()) return;
  const nodes = typeof selector === 'string' ? container.querySelectorAll(selector) : selector;
  if (!nodes || !nodes.length) return;

  const toVars = {
    y: 0,
    opacity: 1,
    clipPath: 'inset(-8% 0% -12% 0%)',
    duration,
    delay,
    stagger: nodes.length > 1 ? stagger : 0,
    ease: TEXT_EASE,
    force3D: true,
    clearProps: 'transform,opacity,clipPath,transition,willChange',
  };

  if (!immediate) {
    toVars.scrollTrigger = {
      trigger: container,
      start,
      once: true,
      fastScrollEnd: true,
    };
  }

  gsap.fromTo(
    nodes,
    {
      y,
      opacity: 0,
      clipPath: 'inset(0% 0% 100% 0%)',
      transition: 'none',
      willChange: 'transform, opacity, clip-path',
    },
    toVars
  );
}

/**
 * Subtle staggered paragraph/subtitle reveal.
 */
export function animateParagraphStagger(
  container,
  selector,
  {
    duration = 0.78,
    stagger = 0.06,
    y = 18,
    start = 'top 92%',
    immediate = false,
    delay = 0,
  } = {}
) {
  if (!container || prefersReducedMotion()) return;
  const nodes = typeof selector === 'string' ? container.querySelectorAll(selector) : selector;
  if (!nodes || !nodes.length) return;

  const toVars = {
    y: 0,
    opacity: 1,
    duration,
    delay,
    stagger: nodes.length > 1 ? stagger : 0,
    ease: TEXT_EASE,
    force3D: true,
    clearProps: 'transform,opacity,transition,willChange',
  };

  if (!immediate) {
    toVars.scrollTrigger = {
      trigger: container,
      start,
      once: true,
      fastScrollEnd: true,
    };
  }

  gsap.fromTo(
    nodes,
    {
      y,
      opacity: 0,
      transition: 'none',
      willChange: 'transform, opacity',
    },
    toVars
  );
}
