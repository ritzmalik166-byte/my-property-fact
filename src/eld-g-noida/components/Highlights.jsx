"use client";

import { noCacheSrc } from "@/eld-g-noida/lib/noCacheSrc";
import { assets, highlights } from "@/eld-g-noida/config/content";
import { useEnquiryModal } from "@/eld-g-noida/context/EnquiryModalContext";
import { Container, Leaf, Section, SectionHeading, cx, pill } from "@/eld-g-noida/components/ui/primitives";

const TONES = {
  dark: {
    section: "bg-[#0b4d36]",
    eyebrow: "text-[#d6eae2]",
    title: "text-white",
    button: pill.ghostDark,
    rule: "border-[#fef9f026]",
    text: "text-white",
    arrowBg: "bg-[#fef9f01a] hover:bg-[#fef9f033]",
    arrow: assets.arrowLight,
  },
  light: {
    section: "bg-[#eef7f3]",
    eyebrow: "text-[#0b4d36]",
    title: "text-black",
    button: pill.outline,
    rule: "border-[#0b4d3626]",
    text: "text-black",
    arrowBg: "bg-[#d6eae2] hover:bg-[#c9e3d8]",
    arrow: assets.arrowDark,
  },
};

/**
 * 3. HIGHLIGHTS — editorial header, compact list (7 cols) and an
 * architectural visual (5 cols) with crisp square edges. Also used for the
 * Specifications section (`light` tone, image on the left). `locked` blurs the
 * image behind an "Unlock" card that opens the enquiry popup; the image is
 * never revealed — a submitted enquiry goes to the thank-you page.
 */
export default function Highlights({ id = "highlights", data = highlights, tone = "dark", label = "Highlights", reverse = false, locked = false }) {
  const { openEnquiry } = useEnquiryModal();
  const t = TONES[tone];
  const last = data.items.length - 1;

  return (
    <Section id={id} className={t.section}>
      <Container className="flex flex-col gap-8 lg:gap-12">
        <div className="flex flex-col items-start gap-5 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow={data.eyebrow}
            title={data.title}
            eyebrowClass={t.eyebrow}
            titleClass={t.title}
          />
          <div data-reveal className="shrink-0">
            <button type="button" className={t.button} onClick={() => openEnquiry("Learn More", `${label} - Learn More`)}>
              Learn More
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <ul data-reveal-stagger className={cx("self-center border-y py-px lg:col-span-7", t.rule, reverse && "lg:order-2")}>
            {data.items.map((item, i) => (
              <li
                key={item}
                className={cx(
                  "flex items-center justify-between gap-4",
                  i === 0 ? "py-[14px]" : cx("border-t pb-[14px] pt-[15px]", t.rule),
                )}
              >
                <span className="flex items-center gap-4">
                  <Leaf size={20} />
                  <span className={cx("text-[16px] leading-[26px] md:text-[18px] md:leading-[28px]", t.text)}>{item}</span>
                </span>
                {i === last && (
                  <a
                    href="#amenities"
                    aria-label="Explore lifestyle amenities"
                    className={cx("-my-1 grid size-9 shrink-0 place-items-center rounded-full transition-colors duration-300", t.arrowBg)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={t.arrow} alt="" width={16} height={16} />
                  </a>
                )}
              </li>
            ))}
          </ul>

          <div className={cx("overflow-hidden self-center lg:col-span-5", reverse && "lg:order-1")}>
            <div data-reveal-img className="relative isolate h-[260px] w-full overflow-hidden sm:h-[340px] lg:h-[400px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={noCacheSrc(data.image)}
                alt={locked ? `${data.imageAlt} (preview)` : data.imageAlt}
                loading="lazy"
                decoding="async"
                className={cx("absolute inset-0 h-full w-full object-cover", locked && "scale-[1.06] blur-[8px]")}
                style={{ objectPosition: "91% 50%" }}
              />
              {locked && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#32302b33] p-6 backdrop-blur-[8px]">
                  <button
                    type="button"
                    onClick={() => openEnquiry(`Unlock ${data.title}`, `${label} - Unlock ${data.title}`)}
                    className="flex w-full max-w-[320px] flex-col items-center gap-2 rounded-[24px] border border-[#ffffffcc] bg-[#ffffffbf] px-7 py-5 text-center shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)] backdrop-blur-[24px] transition-colors duration-300 hover:bg-[#ffffffe6]"
                  >
                    <span className="grid size-10 place-items-center rounded-full bg-[#147b5826]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={assets.lock} alt="" width={20} height={20} />
                    </span>
                    <span className="font-['SG_Outfit'] text-[16px] font-medium leading-[24px] text-black">
                      Unlock {data.title}
                    </span>
                    <span className="text-[14px] leading-[22px] tracking-[0.1px] text-[#00000099]">
                      Share your details to get the complete specifications.
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
