"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { site } from "@/eldeco-greater-noida/config/content";

const REDIRECT_SECONDS = 8;

export default function ThankYouView({ landingPath = "/eldeco-greater-noida" }) {
  const router = useRouter();
  const [left, setLeft] = useState(REDIRECT_SECONDS);

  useEffect(() => {
    if (left <= 0) {
      router.replace(landingPath);
      return undefined;
    }
    const t = window.setTimeout(() => setLeft((v) => v - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left, router, landingPath]);

  return (
    <main className="relative grid min-h-[100svh] place-items-center overflow-hidden bg-[#33251f] px-5 py-16 text-[#fcf7ee]">
      <Image src="/eldeco-greater-noida/banner-skyline.jpg" alt="" fill priority sizes="100vw" className="object-cover opacity-25" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#33251f]/60 via-[#33251f]/80 to-[#33251f]" />

      <section className="s3-glass relative w-full max-w-lg rounded-[30px] px-6 py-12 text-center sm:px-12">
        <Image src={site.logo} alt="Eldeco" width={390} height={78} className="mx-auto h-7 w-auto brightness-0 invert" />
        <div className="mx-auto mt-8 grid size-20 place-items-center rounded-full bg-[#f9d4a1] text-[#33251f]">
          <svg viewBox="0 0 24 24" className="size-9" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h1 className="mt-7 text-4xl leading-tight sm:text-5xl">Thank you!</h1>
        <p className="mx-auto mt-4 max-w-sm text-white/70">
          Your enquiry for <span className="text-[#f9d4a1]">{site.name}</span> has been received. Our property expert will reach out to you shortly.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={landingPath} className="s3-cta s3-cta--gold justify-center">
            Back to {site.name}
          </Link>
        </div>
        <p className="mt-6 text-xs text-white/45">Redirecting in {left}s…</p>
      </section>
    </main>
  );
}
