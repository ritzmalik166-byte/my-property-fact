import { gsap, prefersReducedMotion } from './mpfGsap';

export function runHeroAnimations(container) {
  if (!container || prefersReducedMotion()) return;

  const tl = gsap.timeline({ defaults: { ease: 'power3.out', force3D: true } });

  tl.fromTo(
    '.mpf-hero-bg-img',
    { scale: 1.06, transition: 'none', willChange: 'transform' },
    {
      scale: 1,
      duration: 1.35,
      clearProps: 'transform,transition,willChange',
    },
    0
  )
    .fromTo(
      '.mpf-navbar',
      { y: -18, opacity: 0, transition: 'none', willChange: 'transform, opacity' },
      {
        y: 0,
        opacity: 1,
        duration: 0.72,
        clearProps: 'transform,opacity,transition,willChange',
      },
      0.04
    )
    .fromTo(
      '.mpf-hero-search-card',
      { y: 28, opacity: 0, transition: 'none', willChange: 'transform, opacity' },
      {
        y: 0,
        opacity: 1,
        duration: 0.85,
        clearProps: 'transform,opacity,transition,willChange',
      },
      0.1
    )
    .fromTo(
      '.mpf-hero-stagger',
      { y: 16, opacity: 0, transition: 'none', willChange: 'transform, opacity' },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        stagger: 0.05,
        clearProps: 'transform,opacity,transition,willChange',
      },
      0.22
    )
    .fromTo(
      '.mpf-hero-filters-row > *',
      { y: 14, opacity: 0, transition: 'none', willChange: 'transform, opacity' },
      {
        y: 0,
        opacity: 1,
        duration: 0.56,
        stagger: 0.04,
        clearProps: 'transform,opacity,transition,willChange',
      },
      0.3
    )
    .fromTo(
      '.mpf-hero-chatbot',
      { y: 20, opacity: 0, transition: 'none', willChange: 'transform, opacity' },
      {
        y: 0,
        opacity: 1,
        duration: 0.72,
        clearProps: 'transform,opacity,transition,willChange',
      },
      0.34
    );

  // Subtle ambient float on chatbot badge
  gsap.to('.mpf-hero-chatbot', {
    y: -6,
    duration: 2.4,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
    delay: 0.85,
  });

  // Scroll-linked parallax on hero backdrop
  gsap.to('.mpf-hero-bg-img', {
    yPercent: 12,
    scale: 1.04,
    ease: 'none',
    scrollTrigger: {
      trigger: container,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });

  return () => tl.kill();
}
