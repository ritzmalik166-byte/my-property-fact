"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/** Height of the fixed header, so anchor jumps don't hide section tops. */
const HEADER_OFFSET = -80;

/** Lock / unlock page scroll from anywhere (modal, mobile menu). */
export function lockScroll(locked) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(locked ? "sg:lock" : "sg:unlock"));
}

/** Re-measure trigger positions after content changes height (e.g. "show more"). */
export function refreshScroll() {
  if (typeof window === "undefined") return;
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

/** Smooth-scrolls to a section id like "#price". */
export function scrollToHash(hash) {
  if (typeof window === "undefined") return;
  const target = hash === "#" || hash === "#top" ? 0 : document.querySelector(hash);
  if (target === null) return;
  const lenis = window.__sgLenis;
  if (lenis) lenis.scrollTo(target, { offset: target === 0 ? 0 : HEADER_OFFSET, duration: 1.3 });
  else if (target === 0) window.scrollTo({ top: 0, behavior: "smooth" });
  else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + HEADER_OFFSET, behavior: "smooth" });
}

/**
 * Lenis smooth scrolling + declarative GSAP ScrollTrigger reveals:
 *   data-reveal           fade + 24px rise when it enters the viewport
 *   data-reveal-stagger   its children fade up one after another
 *   data-reveal-img       image wrapper eases from a soft zoom
 *   data-hero             hero items animate in on load, in DOM order
 * Elements carrying these attributes must not also carry Tailwind
 * opacity / transform classes (Tailwind runs with `important: true`).
 */
export default function SmoothScroll({ children }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis = null;
    let tickerFn = null;
    let lockCount = 0;

    const onLock = () => {
      lockCount += 1;
      lenis?.stop();
      document.documentElement.classList.add("sg-locked");
    };
    const onUnlock = () => {
      lockCount = Math.max(0, lockCount - 1);
      if (lockCount === 0) {
        lenis?.start();
        document.documentElement.classList.remove("sg-locked");
      }
    };
    window.addEventListener("sg:lock", onLock);
    window.addEventListener("sg:unlock", onUnlock);

    if (!reduce) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
      });
      window.__sgLenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tickerFn = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);
    }

    const onAnchorClick = (event) => {
      const anchor = event.target.closest?.('a[href^="#"]');
      if (!anchor || !root.contains(anchor)) return;
      event.preventDefault();
      scrollToHash(anchor.getAttribute("href"));
    };
    document.addEventListener("click", onAnchorClick);

    const ctx = gsap.context(() => {
      if (reduce) return;
      const ease = "power3.out";

      gsap.from(gsap.utils.toArray("[data-hero]", root), {
        autoAlpha: 0,
        y: 28,
        duration: 1,
        ease,
        stagger: 0.09,
        delay: 0.15,
      });

      gsap.utils.toArray("[data-reveal]", root).forEach((el) => {
        gsap.from(el, {
          autoAlpha: 0,
          y: 24,
          duration: 0.9,
          ease,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray("[data-reveal-stagger]", root).forEach((parent) => {
        gsap.from(parent.children, {
          autoAlpha: 0,
          y: 24,
          duration: 0.8,
          ease,
          stagger: 0.07,
          scrollTrigger: { trigger: parent, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray("[data-reveal-img]", root).forEach((el) => {
        gsap.from(el, {
          autoAlpha: 0,
          scale: 1.06,
          duration: 1.2,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const raf = requestAnimationFrame(refresh);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", refresh);
      window.removeEventListener("sg:lock", onLock);
      window.removeEventListener("sg:unlock", onUnlock);
      document.removeEventListener("click", onAnchorClick);
      document.documentElement.classList.remove("sg-locked");
      ctx.revert();
      if (tickerFn) gsap.ticker.remove(tickerFn);
      lenis?.destroy();
      if (window.__sgLenis === lenis) delete window.__sgLenis;
    };
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
