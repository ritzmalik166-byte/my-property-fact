"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { stats } from "@/eldeco-greater-noida/config/content";

gsap.registerPlugin(ScrollTrigger);

const fmt = (n, format) =>
  format === "indian" ? Math.round(n).toLocaleString("en-IN") : String(Math.round(n));

export default function Stats() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const ctx = gsap.context(() => {
      root.querySelectorAll("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count);
        const format = el.dataset.format;
        const obj = { v: 0 };
        el.textContent = fmt(0, format);
        gsap.to(obj, {
          v: target,
          duration: 2.2,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => {
            el.textContent = fmt(obj.v, format);
          },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} aria-label="Project at a glance" className="s3-dark relative overflow-hidden bg-[#33251f] py-10 text-[#fcf7ee] sm:py-14">
      <div className="s3-grain pointer-events-none absolute inset-0 opacity-40" />
      <div
        data-reveal-stagger
        className="relative mx-auto grid max-w-[1440px] grid-cols-2 gap-y-12 px-5 sm:px-8 lg:grid-cols-4 lg:px-10"
      >
        {stats.map((s, i) => (
          <div key={s.label} className={`px-3 sm:px-6 ${i % 2 ? "border-l border-white/10" : ""} ${i > 0 ? "lg:border-l lg:border-white/10" : ""}`}>
            <p className="text-[1.6rem] font-semibold leading-none tracking-tight sm:text-[2rem] lg:text-[2.2rem]">
              <span data-count={s.value} data-format={s.format}>
                {fmt(s.value, s.format)}
              </span>
            </p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#f9d4a1]">{s.unit}</p>
            <p className="mt-1 text-sm text-white/55">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
