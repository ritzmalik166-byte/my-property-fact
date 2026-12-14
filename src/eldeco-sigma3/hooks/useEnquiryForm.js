"use client";

import { useCallback, useState } from "react";
import { leadConfig } from "@/eldeco-sigma3/config/content";
import { thankYouPathFor } from "@/eldeco-sigma3/config/campaigns";
import { useEnquiry } from "@/eldeco-sigma3/context/EnquiryContext";
import { EnquiryValidationError, submitEnquiry } from "@/eldeco-sigma3/lib/enquirySubmit";

export function useEnquiryForm() {
  const { campaignKey } = useEnquiry();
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
    setFieldErrors({});
    setError("");
    setStatus("loading");
    try {
      await submitEnquiry(form, campaignKey);
      try {
        window.sessionStorage.setItem(leadConfig.sessionSubmittedKey, "1");
      } catch {
        /* private mode */
      }
      setStatus("success");
      form.reset();
      // Hard navigation so the thank-you page (and its conversion tags) always load fresh.
      window.location.href = thankYouPathFor(campaignKey);
    } catch (err) {
      if (err instanceof EnquiryValidationError) {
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
