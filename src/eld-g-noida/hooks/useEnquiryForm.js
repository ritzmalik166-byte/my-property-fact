"use client";

import { useCallback, useState } from "react";
import { validateLeadFields } from "@/lib/leadValidation";
import { leadConfig } from "@/eld-g-noida/config/lead";
import { useEnquiryModal } from "@/eld-g-noida/context/EnquiryModalContext";
import { downloadBrochure, markBrochureRequested } from "@/eld-g-noida/lib/brochure";
import { EnquiryFieldError, postEnquiry, readEnquiryForm } from "@/eld-g-noida/services/enquiryService";

/** Instant client-side checks (the controller re-validates on the server). */
function precheck(values) {
  const v = validateLeadFields(values);
  const errors = {};
  if (v.name) errors.name = v.name;
  if (v.phone) errors.phone = v.phone;
  if (v.email) errors.email = v.email;
  if (!values.consent) errors.consent = "Please accept the consent to continue";
  return errors;
}

/** Gives the browser time to start the PDF download before the page changes. */
const DOWNLOAD_HEAD_START_MS = 900;

/**
 * Form state for any enquiry form on the page. On success the user is sent to
 * the thank-you page with a full navigation, so its conversion tags load fresh.
 * With `brochure`, the brochure PDF downloads first.
 */
export function useEnquiryForm({ brochure = false } = {}) {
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
      setStatus("success");
      if (brochure) {
        markBrochureRequested();
        downloadBrochure();
        await new Promise((r) => setTimeout(r, DOWNLOAD_HEAD_START_MS));
      }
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
  }, [campaignKey, brochure]);

  return {
    status,
    isSubmitting: status === "loading" || status === "success",
    error,
    fieldErrors,
    clearFieldError,
    handleSubmit,
  };
}
