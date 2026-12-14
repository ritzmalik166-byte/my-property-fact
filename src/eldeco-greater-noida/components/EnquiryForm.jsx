"use client";

import { useId } from "react";
import { useEnquiryForm } from "@/eldeco-greater-noida/hooks/useEnquiryForm";
import { footer } from "@/eldeco-greater-noida/config/content";
import { ArrowIcon } from "./ui/Icons";

function Field({ id, label, error, onInput, ...props }) {
  return (
    <div className="s3-field">
      <input id={id} placeholder=" " aria-invalid={!!error} onInput={onInput} {...props} />
      <label htmlFor={id}>{label}</label>
      {error ? <p className="mt-1.5 text-xs text-[#e86f5c]">{error}</p> : null}
    </div>
  );
}

/**
 * @param {{ source?: string, tone?: "dark" | "light", submitLabel?: string, compact?: boolean }} props
 */
export default function EnquiryForm({
  source = "General Enquiry",
  tone = "dark",
  submitLabel = "Request a Call Back",
  compact = false,
}) {
  const uid = useId().replace(/:/g, "");
  const { isSubmitting, error, fieldErrors, clearFieldError, handleSubmit } = useEnquiryForm();

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className={`s3-form ${tone === "light" ? "s3-form--light" : ""} flex flex-col ${compact ? "gap-4" : "gap-5"}`}
    >
      <input type="hidden" name="source" value={source} />
      <Field
        id={`n-${uid}`}
        name="name"
        label="Full Name"
        autoComplete="name"
        error={fieldErrors.name}
        onInput={() => clearFieldError("name")}
      />
      <Field
        id={`p-${uid}`}
        name="phone"
        type="tel"
        inputMode="tel"
        label="Mobile Number"
        autoComplete="tel"
        maxLength={14}
        error={fieldErrors.phone}
        onInput={() => clearFieldError("phone")}
      />
      <Field
        id={`e-${uid}`}
        name="email"
        type="email"
        label="Email Address"
        autoComplete="email"
        error={fieldErrors.email}
        onInput={() => clearFieldError("email")}
      />
      {!compact ? (
        <Field
          id={`m-${uid}`}
          name="message"
          label="Message (optional)"
          maxLength={500}
          error={fieldErrors.message}
          onInput={() => clearFieldError("message")}
        />
      ) : null}

      <label className="flex cursor-pointer items-start gap-3 text-[0.68rem] leading-relaxed opacity-70">
        <input
          type="checkbox"
          name="consent"
          defaultChecked
          className="s3-check mt-0.5 shrink-0"
          onChange={() => clearFieldError("consent")}
        />
        <span>{footer.consent}</span>
      </label>
      {fieldErrors.consent ? <p className="-mt-3 text-xs text-[#e86f5c]">{fieldErrors.consent}</p> : null}

      {error ? (
        <p role="alert" className="rounded-lg bg-[#e86f5c]/10 px-3 py-2 text-xs text-[#e86f5c]">
          {error}
        </p>
      ) : null}

      <button type="submit" disabled={isSubmitting} className="s3-cta s3-cta--gold group mt-1 w-full justify-center">
        <span>{isSubmitting ? "Submitting…" : submitLabel}</span>
        {isSubmitting ? (
          <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          <ArrowIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
        )}
      </button>
    </form>
  );
}
