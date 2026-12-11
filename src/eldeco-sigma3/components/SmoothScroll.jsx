"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const HEADER_OFFSET = -72;

/** Lock / unlock page scroll from anywhere (modal, mobile menu, lightbox). */
export function lockScroll(locked) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(locked ? "s3:lock" : "s3:unlock"));
}

export function refreshScroll() {
  if (typeof window === "undefined") return;
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

/**
 * Declarative, restrained scroll reveals:
 *  data-reveal / .s3-split    soft fade + 16px rise when it enters
 *  data-reveal-stagger        children fade in one after another
 *  data-reveal-img            image fades in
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
      document.documentElement.classList.add("s3-locked");
    };
    const onUnlock = () => {
      lockCount = Math.max(0, lockCount - 1);
      if (lockCount === 0) {
        lenis?.start();
        document.documentElement.classList.remove("s3-locked");
      }
    };
    window.addEventListener("s3:lock", onLock);
    window.addEventListener("s3:unlock", onUnlock);

    if (!reduce) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
      });
      window.__s3lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tickerFn = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);
    }

    const onAnchorClick = (event) => {
      const anchor = event.target.closest?.('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      event.preventDefault();
      const target = hash === "#" || hash === "#top" ? 0 : document.querySelector(hash);
      if (target === null) return;
      if (lenis) lenis.scrollTo(target, { offset: target === 0 ? 0 : HEADER_OFFSET, duration: 1.4 });
      else if (target === 0) window.scrollTo({ top: 0, behavior: "smooth" });
      else target.scrollIntoView({ behavior: "smooth" });
    };
    document.addEventListener("click", onAnchorClick);

    // Restrained motion: short, soft fades only. No parallax, wipes or scrubbing.
    const ctx = gsap.context(() => {
      if (reduce) return;
      const soft = { ease: "power2.out", duration: 0.7 };

      gsap.utils.toArray("[data-reveal], .s3-split", root).forEach((el) => {
        gsap.from(el, {
          ...soft,
          autoAlpha: 0,
          y: 16,
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });

      gsap.utils.toArray("[data-reveal-stagger]", root).forEach((parent) => {
        gsap.from(parent.children, {
          ...soft,
          autoAlpha: 0,
          y: 12,
          stagger: 0.05,
          scrollTrigger: { trigger: parent, start: "top 92%", once: true },
        });
      });

      gsap.utils.toArray("[data-reveal-img]", root).forEach((el) => {
        gsap.from(el, {
          autoAlpha: 0,
          duration: 0.9,
          ease: "power1.out",
          scrollTrigger: { trigger: el, start: "top 94%", once: true },
        });
      });
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const raf = requestAnimationFrame(refresh);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", refresh);
      window.removeEventListener("s3:lock", onLock);
      window.removeEventListener("s3:unlock", onUnlock);
      document.removeEventListener("click", onAnchorClick);
      document.documentElement.classList.remove("s3-locked");
      ctx.revert();
      if (tickerFn) gsap.ticker.remove(tickerFn);
      lenis?.destroy();
      if (window.__s3lenis === lenis) delete window.__s3lenis;
    };
  }, []);

  return (
    <div ref={rootRef} className="s3-smooth">
      {children}
    </div>
  );
}
