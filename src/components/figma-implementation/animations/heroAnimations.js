import { gsap, prefersReducedMotion } from './mpfGsap';

export function runHeroAnimations(container) {
  if (!container || prefersReducedMotion()) return;

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.from('.mpf-hero-bg-img', {
    scale: 1.07,
    duration: 1.35,
    ease: 'power2.out',
    clearProps: 'transform',
  })
    .from(
      '.mpf-navbar',
      {
        y: -22,
        opacity: 0,
        duration: 0.7,
        clearProps: 'transform,opacity',
      },
      0.1
    )
    .from(
      '.mpf-hero-search-card',
      {
        y: 34,
        opacity: 0,
        duration: 0.8,
        clearProps: 'transform,opacity',
      },
      0.24
    )
    .from(
      '.mpf-hero-stagger',
      {
        y: 14,
        opacity: 0,
        duration: 0.45,
        stagger: 0.055,
        clearProps: 'transform,opacity',
      },
      0.42
    )
    .from(
      '.mpf-hero-chatbot',
      {
        scale: 0.78,
        y: 18,
        opacity: 0,
        duration: 0.65,
        ease: 'back.out(1.6)',
        clearProps: 'transform,opacity',
      },
      0.6
    );

  // Subtle ambient background scroll parallax
  gsap.to('.mpf-hero-bg-img', {
    yPercent: 10,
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
