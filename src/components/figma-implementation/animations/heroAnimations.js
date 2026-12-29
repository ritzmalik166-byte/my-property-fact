import { gsap, isCompactViewport, prefersReducedMotion } from './mpfGsap';
import { animateBannerParallax, animateExpandHairline, animateImageMaskReveal, animateStaggerElements } from './scrollAnimations';
import { animateHeadingChars, animateMaskedHeadline, animateParagraphStagger, animateSplitHeading } from './textAnimations';

export function runHeroAnimations(container) {
  if (!container || prefersReducedMotion()) return;

  const tl = gsap.timeline({ defaults: { ease: 'power3.out', force3D: true } });

  tl.fromTo(
    '.mpf-hero-bg-img',
    {
      scale: 1.08,
      clipPath: 'inset(0% 0% 6% 0%)',
      transition: 'none',
      willChange: 'transform, clip-path',
    },
    {
      scale: 1,
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 1.35,
      clearProps: 'transform,clipPath,transition,willChange',
    },
    0
  )
    .fromTo(
      '.mpf-navbar',
      { y: -16, opacity: 0, transition: 'none', willChange: 'transform, opacity' },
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
      { y: 26, opacity: 0, transition: 'none', willChange: 'transform, opacity' },
      {
        y: 0,
        opacity: 1,
        duration: 0.84,
        clearProps: 'transform,opacity,transition,willChange',
      },
      0.1
    )
    .fromTo(
      '.mpf-hero-stagger',
      { y: 15, opacity: 0, transition: 'none', willChange: 'transform, opacity' },
      {
        y: 0,
        opacity: 1,
        duration: 0.64,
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
      { y: 18, opacity: 0, transition: 'none', willChange: 'transform, opacity' },
      {
        y: 0,
        opacity: 1,
        duration: 0.72,
        clearProps: 'transform,opacity,transition,willChange',
      },
      0.34
    );

  // Avoid infinite ambient animations on compact mobile devices
  if (!isCompactViewport()) {
    gsap.to('.mpf-hero-chatbot', {
      y: -6,
      duration: 2.5,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      delay: 0.9,
    });

    gsap.to('.mpf-hero-bg-img', {
      yPercent: 11,
      scale: 1.04,
      ease: 'none',
      scrollTrigger: {
        trigger: container,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  return () => tl.kill();
}

/**
 * Tailored entrance choreography for subpage heroes (Projects, Cities, Builders, Blog, Calculators).
 */
export function runSubHeroEntrance(
  container,
  {
    variant = 'projects',
    titleSelector = '.mpf-sub-hero__title',
    subtitleSelector = '.mpf-sub-hero__subtitle',
    breadcrumbSelector = '.mpf-sub-hero__breadcrumb',
    pillSelector = '.mpf-sub-hero__count-pill',
    floatSelector = '.mpf-sub-hero__float, .mpf-sub-hero__sparkle',
    bannerImgSelector = '',
    hairlineSelector = '',
    useCharSplit = false,
  } = {}
) {
  if (!container || prefersReducedMotion()) return;

  if (bannerImgSelector) {
    if (variant === 'city') {
      const media = container.querySelector('.mpf-city-hero__media');
      const img = container.querySelector(bannerImgSelector);
      if (media) {
        gsap.fromTo(
          media,
          { clipPath: 'inset(0% 0% 100% 0%)', willChange: 'clip-path' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.15,
            ease: 'power3.out',
            clearProps: 'clipPath,willChange',
          }
        );
      }
      if (img) {
        gsap.fromTo(
          img,
          { scale: 1.08, yPercent: -3, willChange: 'transform' },
          {
            scale: 1,
            yPercent: 0,
            duration: 1.25,
            ease: 'power3.out',
            clearProps: 'transform,willChange',
          }
        );
      }
      animateBannerParallax(container, bannerImgSelector, { yPercent: 6, scale: 1.05 });
    } else {
      animateImageMaskReveal(container, bannerImgSelector, {
        direction: 'top',
        scale: 1.1,
        duration: 1.15,
        immediate: true,
      });
      animateBannerParallax(container, bannerImgSelector, { yPercent: 7, scale: 1.07 });
    }
  }

  if (breadcrumbSelector) {
    animateParagraphStagger(container, breadcrumbSelector, {
      y: 10,
      duration: 0.62,
      immediate: true,
      delay: 0.05,
    });
  }

  if (hairlineSelector) {
    animateExpandHairline(container, hairlineSelector, {
      origin: 'center center',
      duration: 0.78,
      immediate: true,
      delay: 0.12,
    });
  }

  const splitWords = container.querySelectorAll(`${titleSelector} .split-word`);
  const splitChars = container.querySelectorAll(`${titleSelector} .split-char`);
  if (useCharSplit && splitChars.length) {
    animateHeadingChars(container, `${titleSelector} .split-char`, {
      immediate: true,
      delay: 0.1,
    });
  } else if (splitWords.length) {
    animateSplitHeading(container, `${titleSelector} .split-word`, {
      immediate: true,
      delay: 0.08,
    });
  } else {
    animateMaskedHeadline(container, titleSelector, {
      immediate: true,
      delay: 0.08,
    });
  }

  if (subtitleSelector) {
    animateParagraphStagger(container, subtitleSelector, {
      y: 16,
      duration: 0.74,
      immediate: true,
      delay: variant === 'blog' ? 0.2 : 0.18,
    });
  }

  if (pillSelector) {
    animateStaggerElements(container, pillSelector, {
      y: 12,
      scale: 0.96,
      duration: 0.65,
      immediate: true,
      delay: 0.26,
    });
  }

  if (floatSelector && !isCompactViewport()) {
    animateStaggerElements(container, floatSelector, {
      y: 14,
      scale: 0.88,
      duration: 0.78,
      stagger: 0.055,
      immediate: true,
      delay: 0.14,
    });
  }
}
