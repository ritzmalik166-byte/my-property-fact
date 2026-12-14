"use client";

import { useState } from "react";
import Image from "next/image";
import { footer, navLinks, site } from "@/eldeco-greater-noida/config/content";

export default function Footer() {
  const [more, setMore] = useState(false);

  return (
    <footer className="s3-dark relative overflow-hidden bg-[#261a15] pb-24 pt-12 text-[#fcf7ee] lg:pb-8">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-10 border-b border-white/10 pb-10 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <Image src={site.logo} alt="Eldeco" width={390} height={78} className="h-7 w-auto brightness-0 invert" />
            <p className="mt-4 text-sm text-white/55">{site.name} · {site.location}</p>
          </div>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-10 gap-y-3 text-sm text-white/70 sm:grid-cols-4 lg:grid-cols-4">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="transition-colors hover:text-[#f9d4a1]">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <dl className="grid gap-3 text-sm">
            <div>
              <dt className="text-[0.65rem] uppercase tracking-[0.25em] text-white/45">Project RERA</dt>
              <dd className="mt-0.5">{footer.projectRera}</dd>
            </div>
            <div>
              <dt className="text-[0.65rem] uppercase tracking-[0.25em] text-white/45">Agent RERA</dt>
              <dd className="mt-0.5">{footer.agentRera}</dd>
            </div>
          </dl>
        </div>

        <div className="pt-8 text-xs leading-relaxed text-white/45">
          <p>
            <span className="font-semibold text-white/70">Disclaimer: </span>
            {footer.disclaimerShort} {more ? footer.disclaimerFull : null}{" "}
            <button type="button" onClick={() => setMore((v) => !v)} className="font-semibold text-[#f9d4a1] underline-offset-4 hover:underline">
              {more ? "Read less" : "Read more"}
            </button>
          </p>
          <p className="mt-6 text-white/35">© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
