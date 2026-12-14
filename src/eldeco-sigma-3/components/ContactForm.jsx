"use client";

import { useId } from "react";
import { assets } from "@/eldeco-sigma-3/config/content";
import { useEnquiryForm } from "@/eldeco-sigma-3/hooks/useEnquiryForm";
import { cx } from "@/eldeco-sigma-3/components/ui/primitives";

/**
 * VIEW — the "Send A Message!" form from the Contact section (frosted card).
 * Same controller as the popup: submits through useEnquiryForm and redirects
 * to the thank-you page on success.
 */
export default function ContactForm() {
  const { isSubmitting, error, fieldErrors, clearFieldError, handleSubmit } = useEnquiryForm();
  const id = useId();

  const label = "text-[13px] font-medium leading-[18px] tracking-[0.4px] text-white";
  const field = (name) =>
    cx(
      "w-full rounded-[8px] border bg-[#ffffff1a] px-4 text-[14px] leading-[21px] tracking-[0.1px] text-white outline-none transition-colors duration-300 placeholder:text-[#ffffff99] focus:border-[#d6eae2] focus:bg-[#ffffff26]",
      fieldErrors[name] ? "border-[#ffb4a8]" : "border-[#ffffff40]",
    );
  const err = "text-[12px] leading-[16px] text-[#ffb4a8]";

  return (
    <form noValidate onSubmit={handleSubmit} className="relative flex flex-col gap-4">
      <input type="hidden" name="source" value="Contact Section - Send A Message" />
      <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-name`} className={label}>
            Name
          </label>
          <input
            id={`${id}-name`}
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Full name"
            maxLength={80}
            aria-invalid={!!fieldErrors.name}
            onChange={() => clearFieldError("name")}
            className={cx(field("name"), "h-[45px]")}
          />
          {fieldErrors.name && <p className={err}>{fieldErrors.name}</p>}
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-phone`} className={label}>
            Mobile (+91)
          </label>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="+91 98XXX XXXXX"
            maxLength={10}
            aria-invalid={!!fieldErrors.phone}
            onChange={(e) => {
              e.target.value = e.target.value.replace(/\D/g, "");
              clearFieldError("phone");
            }}
            className={cx(field("phone"), "h-[45px]")}
          />
          {fieldErrors.phone && <p className={err}>{fieldErrors.phone}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-email`} className={label}>
          Email
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@domain.com"
          maxLength={120}
          aria-invalid={!!fieldErrors.email}
          onChange={() => clearFieldError("email")}
          className={cx(field("email"), "h-[45px]")}
        />
        {fieldErrors.email && <p className={err}>{fieldErrors.email}</p>}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-message`} className={label}>
          Message
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={3}
          maxLength={500}
          placeholder="Share preferred configuration (3 BHK or 4 BHK) or visit date"
          data-lenis-prevent
          onChange={() => clearFieldError("message")}
          className={cx(field("message"), "h-[88px] resize-none py-[10px] leading-[22px]")}
        />
        {fieldErrors.message && <p className={err}>{fieldErrors.message}</p>}
      </div>

      <div className="flex flex-col gap-1">
        <label className="flex cursor-pointer items-start gap-[10px]">
          <span className="relative mt-[2px] grid size-[18px] shrink-0 place-items-center">
            <input
              type="checkbox"
              name="consent"
              defaultChecked
              onChange={() => clearFieldError("consent")}
              className="peer absolute inset-0 size-full cursor-pointer appearance-none rounded-[8px] border border-[#ffffff66] bg-transparent checked:border-transparent checked:bg-[#d6eae2]"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={assets.check} alt="" width={16} height={16} className="pointer-events-none relative hidden peer-checked:block" />
          </span>
          <span className="text-[13px] leading-[22px] tracking-[0.1px] text-[#ffffffcc] sm:text-[14px]">
            I authorize company representatives to Call, SMS, Email or WhatsApp me about its products and offers. This consent
            overrides any registration for DNC/NDNC.
          </span>
        </label>
        {fieldErrors.consent && <p className={err}>{fieldErrors.consent}</p>}
      </div>

      {error && (
        <p role="alert" className="rounded-[8px] bg-[#ffffff14] px-3 py-2 text-[13px] text-[#ffb4a8]">
          {error}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-3 text-[15px] font-medium leading-[20px] tracking-[0.2px] text-[#147b58] transition-colors duration-300 hover:bg-[#d6eae2] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting && (
            <svg viewBox="0 0 24 24" width="16" height="16" className="animate-spin" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
              <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          )}
          {isSubmitting ? "Submitting…" : "Submit Now"}
        </button>
      </div>
    </form>
  );
}
