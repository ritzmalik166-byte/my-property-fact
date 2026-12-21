"use client";

import { useCallback, useState } from "react";
import { validateLeadFields } from "@/lib/leadValidation";
import { leadConfig } from "@/eld-g-noida/config/lead";
import { useEnquiryModal } from "@/eld-g-noida/context/EnquiryModalContext";
import { EnquiryFieldError, postEnquiry, readEnquiryForm } from "@/eld-g-noida/services/enquiryService";

/** Instant client-side checks (the controller re-validates on the server). */
function precheck(values) {
  const v = validateLeadFields(values);
  const errors = {};
  if (v.name) errors.name = v.name;
  if (v.phone) errors.phone = v.phone;
  if (v.email) errors.email = v.email;
  return errors;
}

/**
 * Form state for any enquiry form on the page. On success the user is sent to
 * the thank-you page with a full navigation, so its conversion tags load fresh.
 */
export function useEnquiryForm() {
  const { campaignKey } = useEnquiryModal();
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const clearFieldError = useCallback((field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const handleSubmit = useCallback(async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = readEnquiryForm(form);
    setError("");

    const errors = precheck(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    setStatus("loading");
    try {
      const redirect = await postEnquiry(values, campaignKey);
      try {
        sessionStorage.setItem(leadConfig.submittedKey, "1");
      } catch {
        /* private mode */
      }
      // Taboola lead event: only for /eldeco-greater-noida/6.
      if (campaignKey === "6") {
        window._tfa = window._tfa || [];
        window._tfa.push({ notify: "event", name: "eldeco_gn_lead", id: 1723008 });
        // Give the pixel a moment to send before the page unloads.
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
      setStatus("success");
      window.location.assign(redirect);
    } catch (err) {
      if (err instanceof EnquiryFieldError) {
        setFieldErrors(err.fieldErrors);
        setStatus("idle");
        return;
      }
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }, [campaignKey]);

  return {
    status,
    isSubmitting: status === "loading" || status === "success",
    error,
    fieldErrors,
    clearFieldError,
    handleSubmit,
  };
}
