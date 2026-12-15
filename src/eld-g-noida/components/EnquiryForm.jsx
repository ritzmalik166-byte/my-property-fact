"use client";

import { useId } from "react";
import { useEnquiryForm } from "@/eld-g-noida/hooks/useEnquiryForm";
import { cx } from "@/eld-g-noida/components/ui/primitives";

/**
 * VIEW — enquiry form. Collects the fields and hands submission to the
 * useEnquiryForm hook, which posts to the controller and redirects to the
 * thank-you page on success.
 *
 *  tone      "light" (white card / modal) or "dark" (forest-green panels)
 *  brochure  download the brochure PDF after a successful enquiry
 */
export default function EnquiryForm({ source = "Enquiry Form", submitLabel = "Submit Enquiry", tone = "light", className = "", brochure = false }) {
  const { isSubmitting, error, fieldErrors, clearFieldError, handleSubmit } = useEnquiryForm({ brochure });
  const id = useId();
  const dark = tone === "dark";

  const fieldCls = (name) =>
    cx(
      "h-12 w-full rounded-[12px] border px-4 text-[15px] leading-[22px] outline-none transition-colors duration-300",
      dark
        ? "border-[#fef9f033] bg-[#fef9f00f] text-white placeholder:text-[#ffffffa6] focus:border-[#d6eae2]"
        : "border-[#d6eae2] bg-[#f8fffe] text-[#1d1c16] placeholder:text-[#1d1c1680] focus:border-[#147b58]",
      fieldErrors[name] && "border-[#d64545]",
    );

  const errorCls = cx("mt-1 text-[12px] leading-[16px]", dark ? "text-[#ffb4a8]" : "text-[#c0392b]");

  return (
    <form noValidate onSubmit={handleSubmit} className={cx("flex flex-col gap-4", className)}>
      <input type="hidden" name="source" value={source} />
      {/* Honeypot — hidden from people, filled by bots */}
      <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label htmlFor={`${id}-name`} className="sr-only">
          Full name
        </label>
        <input
          id={`${id}-name`}
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Full Name*"
          maxLength={80}
          aria-invalid={!!fieldErrors.name}
          onChange={() => clearFieldError("name")}
          className={fieldCls("name")}
        />
        {fieldErrors.name && <p className={errorCls}>{fieldErrors.name}</p>}
      </div>

      <div>
        <label htmlFor={`${id}-phone`} className="sr-only">
          Mobile number
        </label>
        <div className="relative">
          <span
            className={cx(
              "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[15px]",
              dark ? "text-[#ffffffcc]" : "text-[#1d1c16b3]",
            )}
          >
            +91
          </span>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="Mobile Number*"
            maxLength={10}
            aria-invalid={!!fieldErrors.phone}
            onChange={(e) => {
              e.target.value = e.target.value.replace(/\D/g, "");
              clearFieldError("phone");
            }}
            className={cx(fieldCls("phone"), "pl-[52px]")}
          />
        </div>
        {fieldErrors.phone && <p className={errorCls}>{fieldErrors.phone}</p>}
      </div>

      <div>
        <label htmlFor={`${id}-email`} className="sr-only">
          Email address
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Email Address*"
          maxLength={120}
          aria-invalid={!!fieldErrors.email}
          onChange={() => clearFieldError("email")}
          className={fieldCls("email")}
        />
        {fieldErrors.email && <p className={errorCls}>{fieldErrors.email}</p>}
      </div>

      <div>
        <label htmlFor={`${id}-message`} className="sr-only">
          Message (optional)
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={2}
          placeholder="Message (optional)"
          maxLength={500}
          aria-invalid={!!fieldErrors.message}
          onChange={() => clearFieldError("message")}
          className={cx(fieldCls("message"), "h-[76px] resize-none py-[10px]")}
        />
        {fieldErrors.message && <p className={errorCls}>{fieldErrors.message}</p>}
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="consent"
            defaultChecked
            onChange={() => clearFieldError("consent")}
            className="mt-[3px] size-4 shrink-0 cursor-pointer accent-[#147b58]"
          />
          <span className={cx("text-[12px] leading-[18px]", dark ? "text-[#ffffffb3]" : "text-[#1d1c16b3]")}>
            I authorise Eldeco and its representatives to contact me via call, SMS, email or WhatsApp. This overrides any
            DND/NDNC registration.
          </span>
        </label>
        {fieldErrors.consent && <p className={errorCls}>{fieldErrors.consent}</p>}
      </div>

      {error && (
        <p role="alert" className={cx("rounded-[8px] px-3 py-2 text-[13px]", dark ? "bg-[#ffffff14] text-[#ffb4a8]" : "bg-[#fdecea] text-[#c0392b]")}>
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className={cx(
          "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-[15px] font-medium tracking-[0.2px] transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-70",
          dark ? "bg-[#d6eae2] text-[#05381a] hover:bg-white" : "bg-[#147b58] text-white hover:bg-[#0b4d36]",
        )}
      >
        {isSubmitting && (
          <svg viewBox="0 0 24 24" width="18" height="18" className="animate-spin" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        )}
        {isSubmitting ? "Submitting…" : submitLabel}
      </button>
    </form>
  );
}
