import { gsap, prefersReducedMotion } from './mpfGsap';

const SMOOTH_EASE = 'power3.out';

function smoothSlideFromBottom(targets, container, {
  y = 30,
  duration = 0.9,
  stagger = 0,
  start = 'top 92%',
} = {}) {
  if (!container || prefersReducedMotion()) return;
  const nodes = typeof targets === 'string' ? container.querySelectorAll(targets) : targets;
  if (!nodes || !nodes.length) return;

  gsap.fromTo(
    nodes,
    {
      y,
      opacity: 0,
      transition: 'none',
      willChange: 'transform, opacity',
    },
    {
      y: 0,
      opacity: 1,
      duration,
      stagger,
      ease: SMOOTH_EASE,
      force3D: true,
      clearProps: 'transform,opacity,transition,willChange',
      scrollTrigger: {
        trigger: container,
        start,
        once: true,
        fastScrollEnd: true,
      },
    }
  );
}

/**
 * Smooth bottom-to-top entrance for cards, media tiles, and feature boxes.
 */
export function animateSectionCards(container, selector = '.mpf-anim-card', stagger = 0.04) {
  if (!container || prefersReducedMotion()) return;
  const targets = container.querySelectorAll(selector);
  if (!targets.length) return;

  const amount = targets.length > 1 ? Math.min(0.22, targets.length * Math.min(stagger, 0.045)) : 0;
  smoothSlideFromBottom(targets, container, {
    y: 32,
    duration: 0.92,
    stagger: amount ? { amount, from: 'start' } : 0,
    start: 'top 92%',
  });
}

/**
 * Smooth slide-up for section eyebrow + subtitle + action button cleanly.
 */
export function animateSectionHeader(container) {
  if (!container || prefersReducedMotion()) return;
  const items = container.querySelectorAll('.mpf-eyebrow, .mpf-section-subtitle, .mpf-view-all-link');
  if (!items.length) return;

  smoothSlideFromBottom(items, container, {
    y: 22,
    duration: 0.82,
    stagger: items.length > 1 ? 0.05 : 0,
    start: 'top 93%',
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
      line.setAttribute('stroke', '#d8af53');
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
 * Subtle continuous scrub parallax for full-bleed architectural banners.
 */
export function animateBannerParallax(container, imgSelector) {
  if (!container || prefersReducedMotion()) return;
  const img = container.querySelector(imgSelector);
  if (!img) return;

  gsap.fromTo(
    img,
    { yPercent: -6, scale: 1.08 },
    {
      yPercent: 6,
      scale: 1.08,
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
 * Smooth bottom-to-top reveal for directory rows and FAQ items.
 */
export function animateRowsStagger(container, rowSelector) {
  if (!container || prefersReducedMotion()) return;
  const rows = container.querySelectorAll(rowSelector);
  if (!rows.length) return;

  const amount = rows.length > 1 ? Math.min(0.2, rows.length * 0.04) : 0;
  smoothSlideFromBottom(rows, container, {
    y: 24,
    duration: 0.84,
    stagger: amount ? { amount, from: 'start' } : 0,
    start: 'top 92%',
  });
}
