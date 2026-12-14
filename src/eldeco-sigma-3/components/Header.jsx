"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { assets, navLinks } from "@/eldeco-sigma-3/config/content";
import { useEnquiryModal } from "@/eldeco-sigma-3/context/EnquiryModalContext";
import { lockScroll, scrollToHash } from "@/eldeco-sigma-3/components/SmoothScroll";
import { cx } from "@/eldeco-sigma-3/components/ui/primitives";

/**
 * "Transparent Overlay Header" from the design — 80px tall with a hairline
 * cream border. Turns solid forest green once the page scrolls.
 */
export default function Header() {
  const { openEnquiry } = useEnquiryModal();
  const [solid, setSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the link of the section in view.
  useEffect(() => {
    const ids = navLinks.map((l) => l.href.slice(1));
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!els.length) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(`#${e.target.id}`);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    lockScroll(true);
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const goMobile = (href) => {
    setMenuOpen(false);
    // Let the scroll lock release before Lenis scrolls.
    setTimeout(() => scrollToHash(href), 60);
  };

  return (
    <header
      className={cx(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-500",
        solid || menuOpen
          ? "border-[#ffffff14] bg-[#0b4d36f2] shadow-[0_8px_30px_rgba(5,56,26,0.18)] backdrop-blur-[12px]"
          : "border-[#fef9f033] bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1536px] items-center justify-between px-5 sm:px-8 md:px-10 lg:h-20 lg:px-12 xl:px-[90px]">
        <a href="#top" aria-label="Eldeco Sigma 3 — back to top" className="shrink-0">
          <Image src={assets.logo} alt="Eldeco" width={140} height={28} priority className="h-6 w-auto lg:h-7" />
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-5 lg:flex xl:gap-8">
          {navLinks.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={cx(
                "whitespace-nowrap text-[14px] font-medium leading-[20px] tracking-[0.2px] transition-colors duration-300 xl:text-[15px]",
                active === l.href ? "text-[#f9d4a1]" : "text-white hover:text-[#d6eae2]",
              )}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => openEnquiry("Enquire Now", "Header - Enquire Now")}
            className="hidden items-center justify-center whitespace-nowrap rounded-full border border-[#d6eae24d] bg-[#147b58e6] px-[25px] py-[11px] text-[15px] font-medium leading-[20px] tracking-[0.2px] text-white backdrop-blur-[12px] transition-colors duration-300 hover:bg-[#147b58] sm:inline-flex"
          >
            Enquire Now
          </button>
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-full border border-[#fef9f033] text-white lg:hidden"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              {menuOpen ? (
                <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile / tablet menu */}
      <div
        className={cx(
          "grid overflow-hidden transition-[grid-template-rows] duration-500 lg:hidden",
          menuOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0">
          <nav aria-label="Mobile" className="flex flex-col px-5 pb-6 pt-2 sm:px-8 md:px-10">
            {navLinks.map((l) => (
              <button
                key={l.href}
                type="button"
                onClick={() => goMobile(l.href)}
                className="border-b border-[#fef9f01f] py-[14px] text-left text-[16px] font-medium text-white"
              >
                {l.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                openEnquiry("Enquire Now", "Mobile Menu - Enquire Now");
              }}
              className="mt-5 rounded-full bg-[#147b58] px-6 py-3 text-[15px] font-medium text-white"
            >
              Enquire Now
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
