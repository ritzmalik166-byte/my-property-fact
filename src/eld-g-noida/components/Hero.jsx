"use client";

import { getImageProps } from "next/image";
import { hero } from "@/eld-g-noida/config/content";
import { useEnquiryModal } from "@/eld-g-noida/context/EnquiryModalContext";
import { Container, Leaf, pill } from "@/eld-g-noida/components/ui/primitives";

/** Art-directed banner: mobile < 768px ≤ tablet < 1024px ≤ desktop. */
function Banner() {
  const { banners } = hero;
  const common = { alt: banners.alt, sizes: "100vw", quality: 75, priority: true };
  const { props: desktop } = getImageProps({ ...common, ...banners.desktop });
  const { props: tablet } = getImageProps({ ...common, ...banners.tablet });
  const { props: mobile } = getImageProps({ ...common, ...banners.mobile });

  return (
    <picture>
      <source media="(min-width: 1024px)" srcSet={desktop.srcSet} sizes={desktop.sizes} width={desktop.width} height={desktop.height} />
      <source media="(min-width: 768px)" srcSet={tablet.srcSet} sizes={tablet.sizes} width={tablet.width} height={tablet.height} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
      <img {...mobile} className="block h-auto w-full" />
    </picture>
  );
}

/**
 * 1. HERO — campaign creative (mobile / tablet / desktop) shown uncropped below
 * the header, then a green band with the CTAs and 3 key-fact cards.
 */
export default function Hero() {
  const { openEnquiry } = useEnquiryModal();
  const { cards } = hero;

  return (
    <section id="top" className="bg-[#0b4d36] pt-16 lg:pt-20">
      <h1 className="sr-only">
        {hero.title} — {hero.eyebrow}
      </h1>

      <button
        type="button"
        onClick={() => openEnquiry("Book A Site Visit", "Hero - Banner")}
        aria-label="Enquire now about the Eldeco new launch in Greater Noida"
        className="block w-full cursor-pointer"
      >
        <Banner />
      </button>

      <div className="py-8 lg:py-10">
        <Container className="flex flex-col gap-6 lg:gap-8">
          <div data-hero className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button type="button" className={pill.solid} onClick={() => openEnquiry("Book A Site Visit", "Hero - Book A Site Visit")}>
              Book A Site Visit
            </button>
            <button type="button" className={pill.ghostDark} onClick={() => openEnquiry("Download Brochure", "Hero - Download Brochure", { brochure: true })}>
              Download Brochure
            </button>
          </div>

          <div data-hero className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4 lg:gap-6">
            <div className="flex flex-col items-center justify-center gap-1 rounded-[24px] border border-[#fef9f033] bg-[#05381a] px-[25px] py-5 text-center lg:py-6">
              <p className="font-['SG_Outfit'] text-[28px] font-semibold leading-[36px] tracking-[-0.5px] text-white lg:text-[36px] lg:leading-[44px]">
                {cards.left.title}
              </p>
              <p className="text-[15px] leading-[24px] text-white lg:text-[18px] lg:leading-[28px]">{cards.left.text}</p>
            </div>

            <button
              type="button"
              onClick={() => openEnquiry(cards.center.cta, "Hero - Offer Card")}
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

            <div className="flex flex-col items-center justify-center gap-1 rounded-[24px] border border-[#fef9f033] bg-[#05381a] px-[25px] py-5 text-center lg:py-6">
              <p className="font-['SG_Outfit'] text-[28px] font-semibold leading-[36px] tracking-[-0.5px] text-white lg:text-[36px] lg:leading-[44px]">
                {cards.right.title}
              </p>
              <p className="text-[15px] leading-[24px] text-white lg:text-[18px] lg:leading-[28px]">{cards.right.text}</p>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
