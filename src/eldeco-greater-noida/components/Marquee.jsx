import Image from "next/image";
import { marqueeItems, site } from "@/eldeco-greater-noida/config/content";

function Row({ ariaHidden = false }) {
  return (
    <div className="s3-marquee-track flex shrink-0 items-center" aria-hidden={ariaHidden}>
      {marqueeItems.map((item) => (
        <span key={item} className="flex items-center">
          <span className="whitespace-nowrap px-5 text-sm font-semibold uppercase leading-none tracking-[0.18em] text-[#542b1b] sm:px-8 sm:text-base">
            {item}
          </span>
          <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border border-[#ac7b47]/50 bg-[#fcf7ee] sm:size-9">
            <Image src={site.leaf} alt="" width={64} height={64} className="size-5 rounded-full object-cover sm:size-6" />
          </span>
        </span>
      ))}
    </div>
  );
}

export default function Marquee() {
  return (
    <div className="relative z-10 overflow-hidden border-y border-[#33251f]/10 bg-[#f9d4a1] py-3 sm:py-4">
      <div className="s3-marquee flex w-max">
        <Row />
        <Row ariaHidden />
      </div>
    </div>
  );
}
