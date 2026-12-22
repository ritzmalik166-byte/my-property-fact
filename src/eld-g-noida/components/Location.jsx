"use client";

import { noCacheSrc } from "@/eld-g-noida/lib/noCacheSrc";
import { assets, location } from "@/eld-g-noida/config/content";
import { useEnquiryModal } from "@/eld-g-noida/context/EnquiryModalContext";
import { Container, Eyebrow, Heading2, Section, cx } from "@/eld-g-noida/components/ui/primitives";

/**
 * 8. LOCATION ADVANTAGES — connectivity list (6 cols) + map card (6 cols).
 * The map does not link out: the button and the map image open the enquiry popup.
 */
export default function Location() {
  const { map } = location;
  const { openEnquiry } = useEnquiryModal();

  return (
    <Section id="location" className="bg-[#f8fffe]">
      <Container className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="flex flex-col gap-6">
          <div data-reveal className="flex flex-col gap-2">
            <Eyebrow className="text-[#0b4d36]">{location.eyebrow}</Eyebrow>
            <Heading2 className="text-black">
              {location.title[0]}
              <br className="hidden sm:block" /> {location.title[1]}
            </Heading2>
            <p className="pt-1 text-[15px] leading-[26px] text-black md:text-[16px] lg:text-[18px] lg:leading-[28px]">{location.text}</p>
          </div>

          <ul data-reveal-stagger className="overflow-hidden rounded-[24px] border border-[#d6eae2] bg-white">
            {location.places.map((p, i) => (
              <li
                key={p.name}
                className={cx(
                  "flex items-center justify-between gap-3 px-4 py-4 sm:px-5",
                  i > 0 && "border-t border-[#d6eae2]",
                )}
              >
                <span className="flex min-w-0 items-center gap-[14px]">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#d6eae2]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={assets[p.icon]} alt="" width={24} height={24} />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="text-[15px] font-medium leading-[24px] text-[#1d1c16] sm:text-[18px] sm:leading-[28px]">{p.name}</span>
                    <span className="text-[12px] font-medium leading-[18px] tracking-[0.4px] text-[#54433c] sm:text-[13px]">{p.sub}</span>
                  </span>
                </span>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[#d6eae2] px-3 py-1 text-[12px] font-medium leading-[18px] tracking-[0.4px] text-[#0b4d36] sm:px-[14px] sm:text-[13px]">
                  {p.distance}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div
          data-reveal
          className="flex flex-col gap-4 rounded-[24px] border border-[#d6eae2] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.05)] sm:p-6"
        >
          <div className="flex min-w-0 flex-col">
            <h3 className="font-['SG_Outfit'] text-[18px] font-medium leading-[26px] text-black sm:text-[20px] sm:leading-[28px]">{map.title}</h3>
            <p className="text-[13px] font-medium leading-[18px] tracking-[0.4px] text-[#00000080]">{map.sub}</p>
          </div>

          {/* Blurred map preview — the exact location is shared after an enquiry. */}
          <button
            type="button"
            onClick={() => openEnquiry("Get the Exact Location", "Location - Open in Map")}
            aria-label="Open in Map — enquire for the exact project location"
            className="group relative block h-[320px] w-full overflow-hidden rounded-[8px] sm:h-[420px] lg:h-auto lg:flex-1"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={noCacheSrc(map.image)}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full scale-110 object-cover blur-[6px]"
              style={{ objectPosition: "50% 48%" }}
            />
            <span aria-hidden="true" className="absolute inset-0 bg-[#f8fffe4d]" />
            <span className="absolute inset-0 grid place-items-center p-4">
              <span className="inline-flex items-center gap-2 rounded-[8px] bg-[#147b58] px-5 py-3 text-[15px] font-medium leading-[20px] tracking-[0.2px] text-white shadow-[0_10px_30px_-8px_rgba(5,56,26,0.55)] transition-colors duration-300 group-hover:bg-[#0b4d36]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={assets.map} alt="" width={18} height={18} className="brightness-0 invert" />
                Open in Map
              </span>
            </span>
          </button>
        </div>
      </Container>
    </Section>
  );
}
