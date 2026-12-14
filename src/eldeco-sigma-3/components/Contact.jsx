"use client";

import { assets, contact } from "@/eldeco-sigma-3/config/content";
import ContactForm from "@/eldeco-sigma-3/components/ContactForm";
import { Container, Eyebrow, Heading2, Section } from "@/eldeco-sigma-3/components/ui/primitives";

/** 9. CONTACT US & ABOUT DEVELOPER — developer story + credentials left, frosted form right. */
export default function Contact() {
  return (
    <Section id="contact" className="overflow-hidden border-t border-[#ffffff26] bg-[#0b4d36]">
      <Container className="flex flex-col gap-8 lg:gap-12">
        <div data-reveal className="flex max-w-[672px] flex-col gap-2">
          <Eyebrow className="text-[#d6eae2]">{contact.eyebrow}</Eyebrow>
          <Heading2 className="text-white">
            {contact.title[0]}
            <br className="hidden sm:block" /> {contact.title[1]}
          </Heading2>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-12">
          <div className="flex flex-col gap-6">
            <div data-reveal className="flex flex-col gap-3">
              <h3 className="font-['SG_Outfit'] text-[22px] font-semibold leading-[30px] tracking-[-0.2px] text-white md:text-[24px] md:leading-[32px]">
                {contact.developerTitle}
              </h3>
              <p className="text-[15px] leading-[26px] text-[#ffffffcc] md:text-[16px] lg:text-[18px] lg:leading-[28px]">{contact.developer}</p>
            </div>

            <div data-reveal className="flex flex-col gap-1 rounded-[24px] border border-[#d6eae233] bg-[#ffffff1a] p-5">
              <p className="text-[13px] font-medium uppercase leading-[18px] tracking-[0.65px] text-[#d6eae2]">Project RERA</p>
              <p className="font-['SG_Outfit'] text-[20px] font-medium leading-[28px] text-white">{contact.rera}</p>
            </div>

            <div data-reveal className="flex flex-col gap-4 rounded-[24px] border border-[#d6eae233] bg-[#ffffff1a] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={assets.pin} alt="" width={20} height={20} className="mt-[2px] shrink-0" />
                <div className="flex flex-col gap-[2px]">
                  <p className="text-[13px] font-medium uppercase leading-[18px] tracking-[0.65px] text-[#d6eae2]">Site Address</p>
                  <p className="text-[15px] leading-[24px] text-white md:text-[16px] md:leading-[26px]">{contact.address}</p>
                </div>
              </div>
              <span className="self-start whitespace-nowrap rounded-full bg-[#d6eae2] px-4 py-[6px] text-[13px] font-medium leading-[18px] tracking-[0.4px] text-[#0b4d36] sm:self-auto">
                {contact.established}
              </span>
            </div>
          </div>

          <div className="relative self-start">
            {/* Mint glows behind the frosted card */}
            <div aria-hidden="true" className="pointer-events-none absolute -top-8 right-[-32px] size-56 rounded-full bg-[#78d4b433] blur-[128px]" />
            <div aria-hidden="true" className="pointer-events-none absolute -left-8 top-[402px] size-48 rounded-full bg-[#78d4b426] blur-[128px]" />
            <div data-reveal>
              <article className="relative flex flex-col gap-5 rounded-[24px] border border-[#d6eae24d] bg-[#ffffff26] p-5 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] backdrop-blur-[48px] sm:p-8">
                <div className="flex flex-col gap-1">
                  <h3 className="font-['SG_Outfit'] text-[22px] font-semibold leading-[30px] tracking-[-0.2px] text-white md:text-[24px] md:leading-[32px]">
                    {contact.formTitle}
                  </h3>
                  <p className="text-[14px] leading-[22px] tracking-[0.1px] text-[#ffffffcc]">{contact.formText}</p>
                </div>
                <ContactForm />
              </article>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
