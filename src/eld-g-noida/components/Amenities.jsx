"use client";

import { useEffect, useRef, useState } from "react";
import { noCacheSrc } from "@/eld-g-noida/lib/noCacheSrc";
import gsap from "gsap";
import { amenities, assets } from "@/eld-g-noida/config/content";
import { useEnquiryModal } from "@/eld-g-noida/context/EnquiryModalContext";
import { refreshScroll } from "@/eld-g-noida/components/SmoothScroll";
import { Container, Section, SectionHeading, cx, pill } from "@/eld-g-noida/components/ui/primitives";

function AmenityCard({ amenity, extra = false }) {
  return (
    <article data-amenity-extra={extra || undefined} className="group flex flex-col overflow-hidden rounded-[8px] bg-white">
      <div className="flex h-[120px] w-full items-center justify-center bg-[#f4faf7] sm:h-[140px] lg:h-[154px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={noCacheSrc(amenity.icon)}
          loading="lazy"
          decoding="async"
          alt=""
          aria-hidden="true"
          width={112}
          height={90}
          className="h-[70px] w-auto transition-transform duration-500 ease-out group-hover:scale-[1.08] lg:h-[90px]"
        />
      </div>
      <h3 className="flex flex-1 items-center justify-center p-3 text-center font-['SG_Poppins'] text-[13px] font-medium leading-[19.25px] tracking-[0.1px] text-black md:text-[14px]">
        {amenity.name}
      </h3>
    </article>
  );
}

/**
 * 5. AMENITIES — 5-column grid of 14 amenity cards; the 15th slot is the dark
 * "Show 20 More Amenities" card, which reveals the rest in the same grid.
 */
export default function Amenities() {
  const { openEnquiry } = useEnquiryModal();
  const [showMore, setShowMore] = useState(false);
  const gridRef = useRef(null);
  const total = amenities.featured.length + amenities.more.length;
  const hasMore = amenities.more.length > 0;

  useEffect(() => {
    refreshScroll();
    if (!showMore || !gridRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from(gridRef.current.querySelectorAll("[data-amenity-extra]"), {
      autoAlpha: 0,
      y: 18,
      duration: 0.6,
      ease: "power3.out",
      stagger: 0.03,
    });
  }, [showMore]);

  return (
    <Section id="amenities" className="bg-[#0b4d36]">
      <Container className="flex flex-col gap-8 lg:gap-12">
        <div className="flex flex-col items-start gap-5 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow={amenities.eyebrow}
            title={amenities.title}
            eyebrowClass="text-[#d6eae2]"
            titleClass="text-white"
          />
          <div data-reveal className="shrink-0">
            <button
              type="button"
              className={cx(pill.ghostDark, "px-6 py-3")}
              onClick={() => openEnquiry("Enquire About Amenities", "Amenities - Enquire About Amenities")}
            >
              Enquire About Amenities
            </button>
          </div>
        </div>

        <div ref={gridRef} data-reveal-stagger className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-5">
          {amenities.featured.map((a) => (
            <AmenityCard key={a.name} amenity={a} />
          ))}
          {showMore && amenities.more.map((a) => <AmenityCard key={a.name} amenity={a} extra />)}

          <button
            type="button"
            aria-expanded={hasMore ? showMore : undefined}
            onClick={() => (hasMore ? setShowMore((v) => !v) : openEnquiry("Get the Full Amenity List", "Amenities - Full List Card"))}
            className="flex min-h-[160px] flex-col items-center justify-center gap-[10px] border border-[#fef9f033] bg-[#05381a] px-[17px] py-8 transition-colors duration-300 hover:bg-[#0a4524] lg:min-h-[196px]"
          >
            <span className="grid size-10 place-items-center rounded-full bg-[#fef9f01a]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={assets.plus}
                alt=""
                width={20}
                height={20}
                className={cx("transition-transform duration-500", showMore && "rotate-45")}
              />
            </span>
            <span className="text-center text-[15px] font-medium leading-[22px] text-white md:text-[16px]">
              {!hasMore ? "Get the Full Amenity List" : showMore ? "Show Fewer Amenities" : `Show ${total - amenities.featured.length} More Amenities`}
            </span>
          </button>
        </div>
      </Container>
    </Section>
  );
}
