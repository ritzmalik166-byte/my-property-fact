import { gsap, isCompactViewport, prefersReducedMotion } from './mpfGsap';

const SMOOTH_EASE = 'power3.out';

function smoothSlideFromBottom(targets, container, {
  y = 30,
  duration = 0.9,
  stagger = 0,
  start = 'top 92%',
  immediate = false,
  delay = 0,
} = {}) {
  if (!container || prefersReducedMotion()) return;
  const nodes = typeof targets === 'string' ? container.querySelectorAll(targets) : targets;
  if (!nodes || !nodes.length) return;

  const toVars = {
    y: 0,
    opacity: 1,
    duration,
    delay,
    stagger,
    ease: SMOOTH_EASE,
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

/**
 * Smooth bottom-to-top entrance for cards, media tiles, and feature boxes.
 */
export function animateSectionCards(
  container,
  selector = '.mpf-anim-card',
  stagger = 0.04,
  { y = 30, duration = 0.88, start = 'top 92%', immediate = false } = {}
) {
  if (!container || prefersReducedMotion()) return;
  const targets = container.querySelectorAll(selector);
  if (!targets.length) return;

  const amount =
    targets.length > 1 ? Math.min(0.26, targets.length * Math.min(stagger, 0.055)) : 0;
  smoothSlideFromBottom(targets, container, {
    y,
    duration,
    stagger: amount ? { amount, from: 'start' } : 0,
    start,
    immediate,
  });
}

/**
 * Smooth slide-up for section eyebrow + subtitle + action button cleanly.
 */
export function animateSectionHeader(container, { immediate = false } = {}) {
  if (!container || prefersReducedMotion()) return;
  const items = container.querySelectorAll('.mpf-eyebrow, .mpf-section-subtitle, .mpf-view-all-link');
  if (!items.length) return;

  smoothSlideFromBottom(items, container, {
    y: 22,
    duration: 0.82,
    stagger: items.length > 1 ? 0.05 : 0,
    start: 'top 93%',
    immediate,
  });
}

/**
 * Honeycomb entrance for the Top Developers 3-row hexagon wings + central crest.
 * Reveals the center logo with 3D depth + golden glow, sends subtle golden
 * connection light pulses outward, and staggers wing hexagons from center out.
 */
export function animateDeveloperHoneycomb(container) {
  if (!container || prefersReducedMotion()) return;

  const stage = container.querySelector('.mpf-honeycomb-stage');
  const centerEl = container.querySelector('.mpf-hex-center');
  const centerGlow = container.querySelector('.mpf-hex-center-glow');
  const svg = container.querySelector('.mpf-hex-connections');
  const hexNodes = Array.from(container.querySelectorAll('.mpf-hex-item'));

  if (!stage || !centerEl || !hexNodes.length) return;

  // Measure resting geometry before GSAP applies entrance transforms.
  const stageRect = stage.getBoundingClientRect();
  const centerRect = centerEl.getBoundingClientRect();
  const cx = centerRect.left - stageRect.left + centerRect.width / 2;
  const cy = centerRect.top - stageRect.top + centerRect.height / 2;

  const itemsWithDist = hexNodes
    .map((el) => {
      const r = el.getBoundingClientRect();
      const hx = r.left - stageRect.left + r.width / 2;
      const hy = r.top - stageRect.top + r.height / 2;
      const dx = hx - cx;
      const dy = hy - cy;
      return {
        el,
        hx,
        hy,
        dx,
        dist: Math.hypot(dx, dy),
      };
    })
    .sort((a, b) => a.dist - b.dist);

  // Build subtle SVG connection rays from center hex outward to surrounding hexagons.
  const pulseLines = [];
  if (svg && stageRect.width > 0 && stageRect.height > 0) {
    const svgNS = 'http://www.w3.org/2000/svg';
    svg.setAttribute('viewBox', `0 0 ${stageRect.width} ${stageRect.height}`);
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    itemsWithDist.forEach((item, idx) => {
      // Only send pulses to nearest/mid-ring connectors for visual clarity and low overhead.
      if (idx >= 12) return;
      const line = document.createElementNS(svgNS, 'line');
      line.setAttribute('x1', item.hx >= cx ? String(cx + 12) : String(cx - 12));
      line.setAttribute('y1', String(cy));
      line.setAttribute('x2', String(item.hx));
      line.setAttribute('y2', String(item.hy));
      line.setAttribute('stroke', 'var(--mpf-gold-soft)');
      line.setAttribute('stroke-width', '1.35');
      line.setAttribute('stroke-linecap', 'round');

      const len = Math.max(40, Math.hypot(item.hx - cx, item.hy - cy));
      const dashLen = Math.round(Math.min(72, len * 0.34));
      line.style.strokeDasharray = `${dashLen} ${Math.round(len + dashLen)}`;
      line.style.strokeDashoffset = String(dashLen);
      line.style.opacity = '0';

      svg.appendChild(line);
      pulseLines.push({ line, len, dashLen, idx });
    });
  }

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: container,
      start: 'top 90%',
      once: true,
      fastScrollEnd: true,
    },
  });

  tl.fromTo(
    centerEl,
    {
      scale: 0.68,
      opacity: 0,
      rotateY: -18,
      rotateX: 10,
      z: -60,
      transformPerspective: 950,
    },
    {
      scale: 1,
      opacity: 1,
      rotateY: 0,
      rotateX: 0,
      z: 0,
      duration: 0.82,
      ease: 'back.out(1.45)',
      clearProps: 'transform,opacity',
    },
    0
  );

  if (centerGlow) {
    tl.fromTo(
      centerGlow,
      { scale: 0.6, opacity: 0 },
      { scale: 1.08, opacity: 0.88, duration: 0.62, ease: 'power2.out' },
      0.08
    ).to(
      centerGlow,
      { scale: 1, opacity: 0.34, duration: 0.9, ease: 'power2.inOut', clearProps: 'transform' },
      0.7
    );
  }

  // Light pulses travel outward from the central logo as the wings reveal.
  pulseLines.forEach(({ line, len, dashLen, idx }) => {
    const startAt = 0.22 + idx * 0.032;
    tl.fromTo(
      line,
      { strokeDashoffset: dashLen, opacity: 0 },
      {
        strokeDashoffset: -len * 0.85,
        opacity: 0.58,
        duration: 0.52,
        ease: 'power2.out',
      },
      startAt
    ).to(
      line,
      { opacity: 0, duration: 0.32, ease: 'power2.in' },
      startAt + 0.34
    );
  });

  // Stagger surrounding hexagons from center outward with subtle 3D depth & rotation.
  itemsWithDist.forEach(({ el, dx }, idx) => {
    const isLeft = dx < 0;
    tl.fromTo(
      el,
      {
        scale: 0.78,
        y: 18,
        z: -42,
        rotateY: isLeft ? 16 : -16,
        rotateX: 9,
        rotateZ: isLeft ? -4 : 4,
        opacity: 0,
        transformPerspective: 900,
      },
      {
        scale: 1,
        y: 0,
        z: 0,
        rotateY: 0,
        rotateX: 0,
        rotateZ: 0,
        opacity: 1,
        duration: 0.66,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      },
      0.26 + idx * 0.042
    );
  });
}

/**
 * Animates the interactive callout pins + visual frame over the tools section smoothly from bottom.
 */
export function animateToolCalloutPins(container) {
  if (!container || prefersReducedMotion()) return;
  smoothSlideFromBottom('.mpf-tools-visual', container, {
    y: 30,
    duration: 0.92,
    start: 'top 92%',
  });
  smoothSlideFromBottom('.mpf-tool-pin', container, {
    y: 22,
    duration: 0.8,
    stagger: 0.08,
    start: 'top 92%',
  });
}

/**
 * Subtle continuous scrub parallax for full-bleed architectural banners on desktop/tablet.
 * Skips continuous scroll scrub on compact viewports (< 768px) to preserve mobile 60fps.
 */
export function animateBannerParallax(container, imgSelector, { yPercent = 6, scale = 1.08 } = {}) {
  if (!container || prefersReducedMotion()) return;
  const img = container.querySelector(imgSelector);
  if (!img) return;

  if (isCompactViewport()) {
    gsap.fromTo(
      img,
      { scale: 1.05 },
      {
        scale: 1,
        duration: 1.05,
        ease: SMOOTH_EASE,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: container,
          start: 'top 92%',
          once: true,
        },
      }
    );
    return;
  }

  gsap.fromTo(
    img,
    { yPercent: -yPercent, scale },
    {
      yPercent,
      scale,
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
 * Architectural directional clip-path + scale settle reveal for imagery and media frames.
 */
export function animateImageMaskReveal(
  container,
  imgSelector,
  {
    direction = 'bottom',
    scale = 1.08,
    duration = 1.02,
    stagger = 0.07,
    start = 'top 91%',
    immediate = false,
    delay = 0,
  } = {}
) {
  if (!container || prefersReducedMotion()) return;
  const nodes = typeof imgSelector === 'string' ? container.querySelectorAll(imgSelector) : imgSelector;
  if (!nodes || !nodes.length) return;

  const fromClip =
    direction === 'left'
      ? 'inset(0% 100% 0% 0%)'
      : direction === 'top'
        ? 'inset(0% 0% 100% 0%)'
        : 'inset(14% 0% 0% 0%)';

  const staggerVal =
    nodes.length > 1 ? Math.min(0.28, nodes.length * Math.min(stagger, 0.07)) : 0;

  const toVars = {
    clipPath: 'inset(0% 0% 0% 0%)',
    scale: 1,
    opacity: 1,
    duration,
    delay,
    stagger: staggerVal ? { amount: staggerVal, from: 'start' } : 0,
    ease: SMOOTH_EASE,
    force3D: true,
    clearProps: 'clipPath,transform,opacity,transition,willChange',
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
      clipPath: fromClip,
      scale,
      opacity: 0.72,
      transition: 'none',
      willChange: 'clip-path, transform, opacity',
    },
    toVars
  );
}

/**
 * Coordinated staggered reveal triggered on dynamic filter/tab/page updates (no ScrollTrigger).
 */
export function animateFilterEntrance(container, selector, { y = 22, duration = 0.68 } = {}) {
  if (!container || prefersReducedMotion()) return;
  const targets = container.querySelectorAll(selector);
  if (!targets.length) return;

  gsap.killTweensOf(targets);
  gsap.fromTo(
    targets,
    { y, opacity: 0, transition: 'none', willChange: 'transform, opacity' },
    {
      y: 0,
      opacity: 1,
      duration,
      stagger: targets.length > 1 ? { amount: Math.min(0.22, targets.length * 0.038), from: 'start' } : 0,
      ease: SMOOTH_EASE,
      force3D: true,
      clearProps: 'transform,opacity,transition,willChange',
    }
  );
}

/**
 * General-purpose staggered reveal for stats, feature checklists, amenities, and highlight tiles.
 */
export function animateStaggerElements(
  container,
  selector,
  {
    y = 20,
    x = 0,
    scale = 1,
    duration = 0.76,
    stagger = 0.05,
    start = 'top 92%',
    immediate = false,
    delay = 0,
  } = {}
) {
  if (!container || prefersReducedMotion()) return;
  const targets = container.querySelectorAll(selector);
  if (!targets.length) return;

  const amount =
    targets.length > 1 ? Math.min(0.32, targets.length * Math.min(stagger, 0.06)) : 0;

  const toVars = {
    y: 0,
    x: 0,
    scale: 1,
    opacity: 1,
    duration,
    delay,
    stagger: amount ? { amount, from: 'start' } : 0,
    ease: SMOOTH_EASE,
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
    targets,
    {
      y,
      x,
      scale,
      opacity: 0,
      transition: 'none',
      willChange: 'transform, opacity',
    },
    toVars
  );
}

/**
 * Architectural hairline / bar scale-X expansion.
 */
export function animateExpandHairline(
  container,
  selector,
  { origin = 'left center', duration = 0.8, immediate = false, delay = 0.1 } = {}
) {
  if (!container || prefersReducedMotion()) return;
  const lines = container.querySelectorAll(selector);
  if (!lines.length) return;

  const toVars = {
    scaleX: 1,
    opacity: 1,
    duration,
    delay,
    ease: SMOOTH_EASE,
    clearProps: 'transform,opacity,willChange',
  };

  if (!immediate) {
    toVars.scrollTrigger = {
      trigger: container,
      start: 'top 92%',
      once: true,
    };
  }

  gsap.fromTo(
    lines,
    { scaleX: 0, opacity: 0.4, transformOrigin: origin, willChange: 'transform, opacity' },
    toVars
  );
}

/**
 * Smooth bottom-to-top reveal for directory rows and FAQ items.
 */
export function animateRowsStagger(container, rowSelector) {
  if (!container || prefersReducedMotion()) return;
  const rows = container.querySelectorAll(rowSelector);
  if (!rows.length) return;

  const amount = rows.length > 1 ? Math.min(0.22, rows.length * 0.04) : 0;
  smoothSlideFromBottom(rows, container, {
    y: 24,
    duration: 0.84,
    stagger: amount ? { amount, from: 'start' } : 0,
    start: 'top 92%',
  });
}
