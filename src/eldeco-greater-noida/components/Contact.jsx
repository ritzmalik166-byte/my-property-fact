import Image from "next/image";
import { developer } from "@/eldeco-greater-noida/config/content";
import EnquiryForm from "./EnquiryForm";
import { Eyebrow, SplitText } from "./ui/Text";

export default function Contact() {
  return (
    <section id="contact" className="s3-dark relative overflow-hidden bg-[#33251f] text-[#fcf7ee]">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0">
          <Image src={developer.image} alt="" fill sizes="100vw" className="object-cover opacity-30" />
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-[#33251f] via-[#33251f]/80 to-[#33251f]" />

      <div className="relative mx-auto grid max-w-[1440px] gap-10 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-2 lg:gap-14 lg:px-10 lg:py-20">
        <div className="flex flex-col justify-center">
          <Eyebrow light>{developer.eyebrow}</Eyebrow>
          <SplitText
            text={developer.title}
            italicWords={["since"]}
            className="mt-4 text-[1.6rem] leading-[1.2] sm:text-[2rem] lg:text-[2.4rem]"
          />
          <p data-reveal className="mt-6 max-w-xl leading-relaxed text-white/65">
            {developer.body}
          </p>
        </div>

        <div data-reveal className="s3-glass rounded-lg p-6 sm:p-8">
          <p className="text-[0.65rem] uppercase tracking-[0.3em] text-[#f9d4a1]">Send a message</p>
          <h3 className="mt-2 text-[1.4rem] leading-tight sm:text-[1.75rem]">
            Find your <span className="s3-italic text-[#f9d4a1]">perfect</span> home
          </h3>
          <p className="mb-8 mt-3 text-sm text-white/60">
            We&apos;re here to help — get pricing, floor plans and a private site visit.
          </p>
          <EnquiryForm source="Contact Section" submitLabel="Enquire Now" />
        </div>
      </div>
    </section>
  );
}
