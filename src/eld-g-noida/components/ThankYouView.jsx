"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { assets, hero, site } from "@/eld-g-noida/config/content";
import { Leaf } from "@/eld-g-noida/components/ui/primitives";
import { downloadBrochure, wasBrochureRequested } from "@/eld-g-noida/lib/brochure";

const REDIRECT_SECONDS = 10;

/** Greeting shown after a successful enquiry; returns to the page the lead came from. */
export default function ThankYouView({ landingPath = site.landingPath }) {
  const router = useRouter();
  const [left, setLeft] = useState(REDIRECT_SECONDS);
  const cardRef = useRef(null);
  const [showBrochure, setShowBrochure] = useState(false);

  // Lead asked for the brochure: offer it again in case the browser blocked the automatic download.
  useEffect(() => setShowBrochure(wasBrochureRequested()), []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const ctx = gsap.context(() => {
      gsap.from("[data-ty]", { autoAlpha: 0, y: 22, duration: 0.8, ease: "power3.out", stagger: 0.08, delay: 0.1 });
      gsap.from("[data-ty-check]", { scale: 0.4, autoAlpha: 0, duration: 0.7, ease: "back.out(2)", delay: 0.25 });
    }, cardRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (left <= 0) {
      router.replace(landingPath);
      return undefined;
    }
    const t = window.setTimeout(() => setLeft((v) => v - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left, router, landingPath]);

  return (
    <main className="relative isolate grid min-h-[100svh] place-items-center overflow-hidden bg-[#0b4d36] px-5 py-16">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <Image src={hero.image} alt="" fill priority sizes="100vw" className="object-cover opacity-30" style={{ objectPosition: "50% 21%" }} />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b4d36b3] via-[#0b4d36e6] to-[#05381a]" />
      </div>

      <section ref={cardRef} className="w-full max-w-[560px] rounded-[24px] border border-[#fef9f033] bg-[#32302b8c] px-6 py-12 text-center backdrop-blur-[12px] sm:px-12">
        <div data-ty className="flex justify-center">
          <Image src={assets.logo} alt="Eldeco" width={140} height={28} className="h-7 w-auto" />
        </div>

        <div className="mt-8 flex justify-center">
          <div data-ty-check className="grid size-20 place-items-center rounded-full bg-[#d6eae2] text-[#05381a]">
            <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        <p data-ty className="mt-7 flex items-center justify-center gap-2 text-[13px] font-medium uppercase tracking-[1.3px] text-[#d6eae2]">
          <Leaf size={16} />
          Enquiry Received
        </p>
        <h1 data-ty className="mt-3 font-['SG_Outfit'] text-[36px] font-semibold leading-[44px] tracking-[-0.75px] text-white sm:text-[48px] sm:leading-[56px]">
          Thank You!
        </h1>
        <p data-ty className="mx-auto mt-4 max-w-[420px] text-[16px] leading-[26px] text-[#ffffffd9]">
          Thank you for your interest in <span className="text-[#f9d4a1]">{site.name}</span>. Your enquiry has been received
          and our property expert will reach out to you shortly with prices, floor plans and the latest offers.
        </p>

        <div data-ty className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {showBrochure && (
            <button
              type="button"
              onClick={downloadBrochure}
              className="inline-flex items-center justify-center rounded-full bg-[#d6eae2] px-6 py-3 text-[15px] font-medium tracking-[0.2px] text-[#05381a] transition-colors duration-300 hover:bg-[#c9e3d8]"
            >
              Download Brochure
            </button>
          )}
          <Link
            href={landingPath}
            className="inline-flex items-center justify-center rounded-full bg-[#147b58] px-6 py-3 text-[15px] font-medium tracking-[0.2px] text-white transition-colors duration-300 hover:bg-[#0f6a4b]"
          >
            Back to {site.name}
          </Link>
        </div>
        <p data-ty className="mt-6 text-[12px] text-[#ffffff80]">
          Redirecting in {left}s…
        </p>
      </section>
    </main>
  );
}
