"use client";

import { useEffect, useRef } from "react";
import { getImageProps } from "next/image";
import gsap from "gsap";
import { hero } from "@/eldeco-greater-noida/config/content";
import { useEnquiry } from "@/eldeco-greater-noida/context/EnquiryContext";
import { ArrowIcon, PinIcon } from "./ui/Icons";

/**
 * Campaign banner — separate artwork for mobile (< 768px), tablet (768–1023px)
 * and desktop (≥ 1024px). The artwork carries its own headline and price, so it
 * is shown whole (never cropped or overlaid); <picture> downloads only one file.
 */
function HeroBanner() {
  const common = { alt: hero.bannerAlt, sizes: "100vw", priority: true, quality: 88 };
  const { props: { srcSet: mobile } } = getImageProps({ ...common, ...hero.banner.mobile });
  const { props: { srcSet: tablet } } = getImageProps({ ...common, ...hero.banner.tablet });
  const { props: desktop } = getImageProps({ ...common, ...hero.banner.desktop });

  return (
    <picture className="block w-full">
      <source media="(max-width: 767px)" srcSet={mobile} sizes="100vw" />
      <source media="(max-width: 1023px)" srcSet={tablet} sizes="100vw" />
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- optimised props (incl. alt) come from getImageProps */}
      <img {...desktop} className="s3-hero-media block h-auto w-full max-w-full" />
    </picture>
  );
}

export default function Hero() {
  const { openEnquiry } = useEnquiry();
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    // Gentle entrance only — no scroll-driven zoom.
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "power2.out" } })
        .from(".s3-hero-media", { autoAlpha: 0, duration: 1.2 }, 0)
        .from("[data-hero-in], .s3-hero-title", { autoAlpha: 0, y: 14, duration: 0.8, stagger: 0.06 }, 0.2);
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section id="top" ref={rootRef} className="s3-dark relative w-full overflow-hidden bg-[#33251f] pt-[72px] text-white">
      <div className="relative w-full overflow-hidden bg-[#f5efe4]">
        <HeroBanner />
        {/* Whole banner opens the enquiry form */}
        <button
          type="button"
          aria-label="Register your interest"
          onClick={() => openEnquiry("Register Your Interest", "Hero Banner")}
          className="absolute inset-0 size-full cursor-pointer"
        />
      </div>

      {/* Intro band under the banner */}
      <div className="mx-auto w-full max-w-[1440px] px-5 pb-8 pt-8 sm:px-8 md:pb-12 md:pt-10 lg:px-10 lg:pb-14">
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_320px] lg:gap-12">
          <div>
            <p data-hero-in className="flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-[#f9d4a1] sm:text-xs">
              <PinIcon className="size-4 shrink-0" /> {hero.eyebrow}
            </p>

            <h1 className="s3-hero-title mt-3">
              <span className="block text-sm font-semibold uppercase tracking-[0.4em] text-[#f9d4a1] sm:text-base">
                {hero.titleTop}
              </span>
              <span className="mt-1 block text-[2rem] font-semibold leading-[1.1] tracking-[-0.02em] text-white sm:text-[2.75rem] lg:text-[3.25rem]">
                {hero.titleBottom}
              </span>
            </h1>

            <p data-hero-in className="mt-4 max-w-2xl text-base font-medium text-white/90 sm:text-lg">
              {hero.tagline} · {hero.configs}
            </p>
            <p data-hero-in className="mt-2 text-sm text-white/80 sm:text-base">
              Price: <span className="text-xl font-semibold text-[#f9d4a1] sm:text-2xl">{hero.price}</span> Onwards
            </p>

            <div data-hero-in className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openEnquiry("Book a Site Visit", "Hero CTA")}
                className="s3-cta s3-cta--gold group"
              >
                Book a Site Visit
                <ArrowIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
              <button
                type="button"
                onClick={() => openEnquiry("Download Brochure", "Hero Brochure")}
                className="s3-cta s3-cta--ghost"
              >
                Download Brochure
              </button>
            </div>
          </div>

          {/* EOI card — ivory card with gold border */}
          <div data-hero-in className="w-full rounded-lg border border-[#ac7b47] bg-[#fcf7ee] p-5 text-[#542b1b] shadow-[0_20px_50px_rgba(28,18,13,0.45)] sm:max-w-sm lg:p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#913e25]">EOI Offer</span>
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#913e25] opacity-50" />
                <span className="relative inline-flex size-2.5 rounded-full bg-[#913e25]" />
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 divide-x divide-[#ddbf98]">
              {hero.eoi.map((e) => (
                <div key={e.label} className="first:pr-4 last:pl-5">
                  <p className="text-2xl font-semibold leading-none text-[#33251f]">{e.value}</p>
                  <p className="mt-1.5 text-xs font-semibold uppercase tracking-widest text-[#ac7b47]">{e.label}</p>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => openEnquiry("Unlock the EOI Offer", "Hero EOI Card")}
              className="group mt-5 flex w-full items-center justify-between border-t border-[#ddbf98] pt-4 text-sm font-semibold text-[#913e25]"
            >
              Unlock offer details
              <span className="grid size-8 place-items-center rounded-full bg-[#913e25] text-white transition-transform duration-500 group-hover:-rotate-45">
                <ArrowIcon className="size-4" />
              </span>
            </button>
          </div>
        </div>

        {/* Fact tiles */}
        <ul data-hero-in className="mt-8 grid grid-cols-3 gap-2 sm:gap-3 md:mt-10">
          {hero.facts.map((f) => (
            <li key={f.label} className="min-w-0 rounded-lg border border-[#ddbf98] bg-[#fcf7ee] px-3 py-3 shadow-[0_10px_30px_rgba(28,18,13,0.35)] sm:px-5 sm:py-4">
              <p className="text-lg font-bold leading-none text-[#913e25] sm:text-2xl">
                {f.value}
                {f.unit ? <span className="ml-1 text-[0.7rem] font-semibold text-[#ac7b47] sm:text-sm">{f.unit}</span> : null}
              </p>
              <p className="mt-1.5 text-[0.62rem] font-semibold uppercase leading-snug tracking-[0.06em] text-[#542b1b] sm:text-xs">{f.label}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
