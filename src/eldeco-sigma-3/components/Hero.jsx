"use client";

import { Fragment } from "react";
import Image from "next/image";
import { hero } from "@/eldeco-sigma-3/config/content";
import { useEnquiryModal } from "@/eldeco-sigma-3/context/EnquiryModalContext";
import { Container, Leaf, pill } from "@/eldeco-sigma-3/components/ui/primitives";

/**
 * 1. HERO — 650px full-bleed architectural background, left editorial block,
 * full-width highlight strip and a 3-card bottom row (centre card = EOI offer).
 */
export default function Hero() {
  const { openEnquiry } = useEnquiryModal();
  const { cards } = hero;

  return (
    <section id="top" className="relative isolate flex flex-col overflow-hidden bg-[#32302b] pb-10 pt-16 lg:h-[650px] lg:pb-[50px] lg:pt-[81px]">
      {/* Background + warm scrim */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <Image
          src={hero.image}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: "50% 21%" }}
        />
        <div className="absolute inset-0 bg-[#00000033]" />
        {/* Extra contrast where text sits over the photo on small screens */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#00000040] via-[#0000004d] to-[#00000080] lg:hidden" />
      </div>

      <div className="flex w-full flex-1 flex-col gap-5">
        {/* Upper editorial block */}
        <div className="flex min-h-[286px] flex-1 flex-col justify-center py-10 lg:py-[11px]">
          <Container>
            <div className="flex w-full max-w-[672px] flex-col gap-[14px]">
              <p data-hero className="text-[12px] font-medium uppercase leading-[18px] tracking-[1.3px] text-white md:text-[13px]">
                {hero.eyebrow}
              </p>
              <div data-hero className="flex flex-col gap-1">
                <h1 className="font-['SG_Outfit'] text-[36px] font-semibold leading-[44px] tracking-[-0.75px] text-white md:text-[44px] md:leading-[52px] lg:text-[48px] lg:leading-[56px]">
                  {hero.title}
                </h1>
                <div className="flex items-center gap-[10px]">
                  <Leaf size={24} className="size-5 md:size-6" />
                  <p className="font-['SG_Outfit'] text-[18px] font-semibold leading-[26px] tracking-[1.5px] text-[#d6eae2] md:text-[24px] md:leading-[32px] md:tracking-[2px]">
                    {hero.tagline}
                  </p>
                </div>
              </div>
              <p data-hero className="text-[15px] leading-[24px] text-white md:text-[18px] md:leading-[28px]">
                {hero.body}
              </p>
              <div data-hero className="flex flex-wrap items-center gap-3 pt-1 sm:gap-4">
                <button type="button" className={pill.solid} onClick={() => openEnquiry("Book A Site Visit", "Hero - Book A Site Visit")}>
                  Book A Site Visit
                </button>
                <button type="button" className={pill.glass} onClick={() => openEnquiry("Download Brochure", "Hero - Download Brochure")}>
                  Download Brochure
                </button>
              </div>
            </div>
          </Container>
        </div>

        {/* Lower group: highlight strip + 3 cards */}
        <div className="flex flex-col gap-5">
          <div data-hero className="border-y border-[#fef9f033] bg-[#32302b8c] py-px backdrop-blur-[4px]">
            <Container className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 py-3 md:justify-between md:gap-x-4">
              {hero.strip.map((item, i) => (
                <Fragment key={item}>
                  {i > 0 && (
                    <span aria-hidden="true" className="text-[16px] leading-[24px] text-[#f9d4a1]">
                      ·
                    </span>
                  )}
                  <span className="whitespace-nowrap text-[11px] font-medium uppercase leading-[18px] tracking-[0.65px] text-white sm:text-[12px] lg:text-[13px]">
                    {item}
                  </span>
                </Fragment>
              ))}
            </Container>
          </div>

          <Container>
            <div data-hero className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4 lg:gap-6">
              <div className="flex flex-col items-center justify-center gap-1 rounded-[24px] border border-[#fef9f033] bg-[#32302bbf] px-[25px] py-5 text-center backdrop-blur-[12px] lg:py-6">
                <p className="font-['SG_Outfit'] text-[28px] font-semibold leading-[36px] tracking-[-0.5px] text-white lg:text-[36px] lg:leading-[44px]">
                  {cards.left.title}
                </p>
                <p className="text-[15px] leading-[24px] text-white lg:text-[18px] lg:leading-[28px]">{cards.left.text}</p>
              </div>

              <button
                type="button"
                onClick={() => openEnquiry("Claim the EOI Offer", "Hero - EOI Offer Card")}
                className="flex flex-col items-center justify-center gap-1 rounded-[24px] bg-[#d6eae2] px-6 py-4 text-center transition-colors duration-300 hover:bg-[#c9e3d8]"
              >
                <span className="flex items-center gap-[6px]">
                  <Leaf size={16} />
                  <span className="text-[13px] font-medium uppercase leading-[18px] tracking-[1.3px] text-[#05381a]">
                    {cards.center.eyebrow}
                  </span>
                </span>
                <span className="font-['SG_Outfit'] text-[28px] font-semibold leading-[36px] tracking-[-0.5px] text-black lg:text-[36px] lg:leading-[44px]">
                  {cards.center.title}
                </span>
                <span className="text-[13px] leading-[20px] tracking-[0.1px] text-black lg:text-[14px] lg:leading-[22px]">
                  {cards.center.text}
                </span>
              </button>

              <div className="flex flex-col items-center justify-center gap-1 rounded-[24px] border border-[#fef9f033] bg-[#32302bbf] px-[25px] py-5 text-center backdrop-blur-[12px] lg:py-6">
                <p className="font-['SG_Outfit'] text-[28px] font-semibold leading-[36px] tracking-[-0.5px] text-white lg:text-[36px] lg:leading-[44px]">
                  {cards.right.title}
                </p>
                <p className="text-[15px] leading-[24px] text-white lg:text-[18px] lg:leading-[28px]">{cards.right.text}</p>
              </div>
            </div>
          </Container>
        </div>
      </div>
    </section>
  );
}
