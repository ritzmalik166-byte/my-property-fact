"use client";

import Image from "next/image";
import { assets, highlights } from "@/eldeco-sigma-3/config/content";
import { useEnquiryModal } from "@/eldeco-sigma-3/context/EnquiryModalContext";
import { Container, Leaf, Section, SectionHeading, cx, pill } from "@/eldeco-sigma-3/components/ui/primitives";

/**
 * 3. HIGHLIGHTS — editorial header, compact 7-item list (7 cols) and an
 * architectural visual (5 cols) with crisp square edges.
 */
export default function Highlights() {
  const { openEnquiry } = useEnquiryModal();
  const last = highlights.items.length - 1;

  return (
    <Section id="highlights" className="bg-[#0b4d36]">
      <Container className="flex flex-col gap-8 lg:gap-12">
        <div className="flex flex-col items-start gap-5 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow={highlights.eyebrow}
            title={highlights.title}
            eyebrowClass="text-[#d6eae2]"
            titleClass="text-white"
          />
          <div data-reveal className="shrink-0">
            <button type="button" className={pill.ghostDark} onClick={() => openEnquiry("Learn More", "Highlights - Learn More")}>
              Learn More
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <ul data-reveal-stagger className="self-center border-y border-[#fef9f026] py-px lg:col-span-7">
            {highlights.items.map((item, i) => (
              <li
                key={item}
                className={cx(
                  "flex items-center justify-between gap-4",
                  i === 0 ? "py-[14px]" : "border-t border-[#fef9f026] pb-[14px] pt-[15px]",
                )}
              >
                <span className="flex items-center gap-4">
                  <Leaf size={20} />
                  <span className="text-[16px] leading-[26px] text-white md:text-[18px] md:leading-[28px]">{item}</span>
                </span>
                {i === last && (
                  <a
                    href="#amenities"
                    aria-label="Explore lifestyle amenities"
                    className="-my-1 grid size-9 shrink-0 place-items-center rounded-full bg-[#fef9f01a] transition-colors duration-300 hover:bg-[#fef9f033]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={assets.arrowLight} alt="" width={16} height={16} />
                  </a>
                )}
              </li>
            ))}
          </ul>

          <div className="overflow-hidden self-center lg:col-span-5">
            <div data-reveal-img className="relative h-[260px] w-full sm:h-[340px] lg:h-[400px]">
              <Image
                src={highlights.image}
                alt={highlights.imageAlt}
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
                style={{ objectPosition: "91% 50%" }}
              />
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
