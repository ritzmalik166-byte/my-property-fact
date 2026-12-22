"use client";

import { noCacheSrc } from "@/eld-g-noida/lib/noCacheSrc";
import { about, assets } from "@/eld-g-noida/config/content";
import { useEnquiryModal } from "@/eld-g-noida/context/EnquiryModalContext";
import { Container, Section, SectionHeading, cx, pill } from "@/eld-g-noida/components/ui/primitives";

function Photo({ photo, className = "", position = "50% 50%", sizes }) {
  return (
    <div className={cx("overflow-hidden bg-white", className)}>
      <div data-reveal-img className="relative h-full w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={noCacheSrc(photo.src)} alt={photo.alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: position }} />
      </div>
    </div>
  );
}

function Stat({ stat, dark, className = "" }) {
  return (
    <div
      className={cx(
        "flex h-[140px] shrink-0 flex-col justify-between gap-1 p-6 lg:h-[160px] lg:p-7",
        dark ? "bg-[#0b4d36] text-white" : "bg-[#d6eae2] text-black",
        className,
      )}
    >
      <p className="font-['SG_Outfit'] text-[30px] font-semibold leading-[38px] tracking-[-0.5px] lg:text-[36px] lg:leading-[44px]">
        {stat.title}
      </p>
      <p className="text-[15px] leading-[24px] lg:text-[18px] lg:leading-[28px]">{stat.text}</p>
    </div>
  );
}

/** 2. ABOUT US — editorial split above, 3-column bento collage below. */
export default function About() {
  const { openEnquiry } = useEnquiryModal();
  const { photos, stats } = about;
  const colSizes = "(min-width: 768px) 33vw, 100vw";

  return (
    <Section id="overview" className="bg-[#f8fffe]">
      <Container className="flex flex-col gap-8 lg:gap-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,399fr)_minmax(0,829fr)] lg:gap-8">
          <div className="flex flex-col items-start gap-5">
            <SectionHeading eyebrow={about.eyebrow} title={about.title} eyebrowClass="text-[#05381a]" titleClass="text-black" />
            <div data-reveal>
              <button
                type="button"
                className={cx(pill.solid, "gap-2")}
                onClick={() => openEnquiry("Download Brochure", "About - Download Brochure", { brochure: true })}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={assets.download} alt="" width={16} height={16} />
                Download Brochure
              </button>
            </div>
          </div>
          <p data-reveal className="text-[15px] leading-[26px] text-black md:text-[16px] lg:text-[18px] lg:leading-[28px]">
            {about.body}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:h-[420px] lg:h-[480px]">
          <Photo photo={photos.living} className="h-[360px] md:h-full" sizes={colSizes} />
          {/* Mobile: wrappers dissolve (contents) and both stats move to the end, 7.5 above 4.42 */}
          <div className="contents md:flex md:flex-col md:gap-5">
            <Stat stat={stats[0]} dark className="order-1 md:order-none" />
            <Photo photo={photos.bedroom} className="h-[260px] md:h-auto md:flex-1" sizes={colSizes} />
          </div>
          <div className="contents md:flex md:flex-col md:gap-5">
            <Photo photo={photos.lounge} className="h-[260px] md:h-auto md:flex-1" sizes={colSizes} position="51% 50%" />
            <Stat stat={stats[1]} className="order-1 md:order-none" />
          </div>
        </div>
      </Container>
    </Section>
  );
}
