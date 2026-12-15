import { gsap, prefersReducedMotion } from './mpfGsap';

export function runHeroAnimations(container) {
  if (!container || prefersReducedMotion()) return;

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.from('.mpf-hero-bg-img', {
    scale: 1.1,
    duration: 1.45,
    ease: 'power2.out',
    clearProps: 'transform',
  })
    .from(
      '.mpf-navbar',
      {
        y: -26,
        opacity: 0,
        duration: 0.72,
        clearProps: 'transform,opacity',
      },
      0.08
    )
    .from(
      '.mpf-nav-link, .mpf-nav-actions > button',
      {
        y: -12,
        opacity: 0,
        duration: 0.5,
        stagger: 0.04,
        clearProps: 'transform,opacity',
      },
      0.22
    )
    .from(
      '.mpf-hero-search-card',
      {
        y: 44,
        scale: 0.97,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      },
      0.22
    )
    .from(
      '.mpf-hero-stagger',
      {
        y: 16,
        opacity: 0,
        duration: 0.5,
        stagger: 0.07,
        clearProps: 'transform,opacity',
      },
      0.38
    )
    .from(
      '.mpf-hero-filters-row > *',
      {
        y: 14,
        opacity: 0,
        duration: 0.42,
        stagger: 0.045,
        clearProps: 'transform,opacity',
      },
      0.46
    )
    .from(
      '.mpf-hero-chatbot',
      {
        scale: 0.68,
        y: 24,
        rotation: -8,
        opacity: 0,
        duration: 0.7,
        ease: 'back.out(1.7)',
        clearProps: 'transform,opacity',
      },
      0.56
    );

  // Subtle ambient float on chatbot badge
  gsap.to('.mpf-hero-chatbot', {
    y: -6,
    duration: 2.4,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
    delay: 1.3,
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
