"use client";

import { useState } from "react";
import Image from "next/image";
import { assets, footer } from "@/eldeco-sigma-3/config/content";
import { refreshScroll } from "@/eldeco-sigma-3/components/SmoothScroll";
import { Container } from "@/eldeco-sigma-3/components/ui/primitives";

/** Footer — brand + section links, RERA & disclaimer row, bottom bar. */
export default function Footer() {
  const [full, setFull] = useState(false);

  const toggle = () => {
    setFull((v) => !v);
    refreshScroll();
  };

  return (
    <footer className="bg-[#0b4d36] pb-[30px] pt-[45px]">
      <Container className="flex flex-col gap-8">
        <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:justify-between">
          <a href="#top" aria-label="Eldeco Sigma 3 — back to top" className="rounded-[16px] bg-white px-4 py-[18px] lg:pl-[18px]">
            <Image src={assets.logo} alt="Eldeco" width={175} height={35} className="h-[35px] w-auto" />
          </a>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3">
            {footer.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-[13px] font-medium leading-[18px] tracking-[0.4px] text-[#ffffffd9] transition-colors duration-300 hover:text-white"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="grid grid-cols-1 gap-8 border-y border-[#fef9f026] py-8 lg:grid-cols-[minmax(0,399fr)_minmax(0,829fr)]">
          <div className="flex flex-col gap-3">
            <p className="text-[13px] font-medium uppercase leading-[18px] tracking-[1.3px] text-[#78d4b4]">Registrations &amp; Address</p>
            <div className="flex flex-col gap-[6px] text-[14px] leading-[22px] tracking-[0.1px]">
              <p className="text-[#ffffffd9]">
                Project RERA: <span className="font-medium text-white">{footer.rera}</span>
              </p>
              <p className="pt-1 text-[#ffffffb2]">{footer.address}</p>
            </div>
          </div>
          <div className="flex flex-col gap-[7px]">
            <p className="text-[13px] font-medium uppercase leading-[18px] tracking-[1.3px] text-[#78d4b4]">Disclaimer</p>
            <p className="text-[14px] leading-[22.75px] tracking-[0.1px] text-[#ffffffbf]">
              {footer.disclaimerShort}
              {full && <> {footer.disclaimerFull}</>}{" "}
              <button type="button" onClick={toggle} aria-expanded={full} className="font-semibold text-white hover:underline">
                {full ? "Read Less−" : "Read More+"}
              </button>
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 text-[14px] leading-[22px] tracking-[0.1px] text-[#ffffffa6] sm:flex-row sm:items-center sm:justify-between">
          <p>{footer.copyright}</p>
          <button type="button" onClick={() => !full && toggle()} className="text-left transition-colors duration-300 hover:text-white">
            Disclaimer &amp; Privacy Policy
          </button>
        </div>
      </Container>
    </footer>
  );
}
