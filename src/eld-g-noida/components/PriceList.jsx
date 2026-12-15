"use client";

import { assets, pricing } from "@/eld-g-noida/config/content";
import { useEnquiryModal } from "@/eld-g-noida/context/EnquiryModalContext";
import { scrollToHash } from "@/eld-g-noida/components/SmoothScroll";
import { Container, Section, SectionHeading, cx, pill } from "@/eld-g-noida/components/ui/primitives";

/** Asks the floor-plan section to switch tabs, then scrolls to it. */
function showFloorPlan(key) {
  window.dispatchEvent(new CustomEvent("sg:floorplan", { detail: key }));
  scrollToHash("#floor-plans");
}

/** 4. PRICE LIST — 3-column residence cards. */
export default function PriceList() {
  const { openEnquiry } = useEnquiryModal();

  return (
    <Section id="price" className="bg-[#f8fffe]">
      <Container className="flex flex-col gap-8 lg:gap-12">
        <div className="flex flex-col items-start gap-4 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow={pricing.eyebrow}
            title={pricing.title}
            eyebrowClass="text-[#0b4d36]"
            titleClass="text-[#1d1c16]"
          />
          <p data-reveal className="max-w-[448px] text-[15px] leading-[24px] text-black md:text-[16px] md:leading-[26px] lg:text-[18px] lg:leading-[28px]">
            {pricing.note}
          </p>
        </div>

        <div data-reveal-stagger className={cx("grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6", pricing.cards.length > 2 && "lg:grid-cols-3")}>
          {pricing.cards.map((card) => (
            <article
              key={card.type}
              className="flex flex-col gap-6 rounded-[24px] border border-[#d6eae2] bg-white p-6 transition-shadow duration-500 hover:shadow-[0_18px_40px_-18px_rgba(11,77,54,0.25)] md:p-[33px]"
            >
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[12px] font-medium uppercase leading-[18px] tracking-[0.65px] text-[#05381a] md:text-[13px]">
                    {card.label}
                  </p>
                  <span className="whitespace-nowrap rounded-full bg-[#d6eae2] px-[14px] py-1 text-[12px] font-medium uppercase leading-[18px] tracking-[0.65px] text-black md:text-[13px]">
                    {card.badge}
                  </span>
                </div>

                <div className="flex flex-col gap-[6px]">
                  <h3 className="font-['SG_Outfit'] text-[22px] font-semibold leading-[30px] tracking-[-0.2px] text-black md:text-[24px] md:leading-[32px]">
                    {card.type}
                  </h3>
                  <p
                    className={cx(
                      "font-['SG_Outfit'] text-[30px] font-semibold leading-[38px] tracking-[-0.5px] md:text-[36px] md:leading-[44px]",
                      card.featured ? "text-[#147b58]" : "text-black",
                    )}
                  >
                    {card.price}
                  </p>
                </div>

                <div className="flex items-center justify-between border-y border-[#d6eae2] py-[15px]">
                  <span className="flex items-center gap-[10px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={assets.area} alt="" width={20} height={20} />
                    <span className="text-[16px] leading-[26px] text-black md:text-[18px] md:leading-[28px]">Area</span>
                  </span>
                  <span className="text-[15px] font-medium leading-[20px] tracking-[0.2px] text-black">{card.area}</span>
                </div>
              </div>

              <div className="mt-auto flex flex-col gap-3 pt-1">
                <button
                  type="button"
                  className={pill.outline}
                  onClick={() => openEnquiry(`${card.cta} — ${card.type}`, `Price List - ${card.type} - ${card.cta}`)}
                >
                  {card.cta}
                </button>
                <button
                  type="button"
                  onClick={() => showFloorPlan(card.plan)}
                  className="group inline-flex items-center justify-center gap-[6px] py-[6px] text-[15px] font-medium leading-[20px] tracking-[0.2px] text-[#147b58]"
                >
                  {card.planLabel}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.arrow === "brown" ? assets.arrowBrown : assets.arrowDark}
                    alt=""
                    width={16}
                    height={16}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </button>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
