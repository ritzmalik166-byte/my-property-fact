"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { captureTracking } from "@/eld-g-noida/lib/tracking";

const EnquiryModalContext = createContext(null);

/** `campaignKey` ("home", "1" … "10") decides where leads go — see config/campaigns.js. */
export function EnquiryModalProvider({ children, campaignKey = "home" }) {
  const [state, setState] = useState({ open: false, title: "", source: "", brochure: false });

  useEffect(() => {
    captureTracking();
  }, []);

  /**
   * `title` is the modal heading; `source` tells the CRM which button opened it.
   * `{ brochure: true }` only changes the modal copy for brochure requests (no file is downloaded).
   */
  const openEnquiry = useCallback((title = "Enquire Now", source = title, { brochure = false } = {}) => {
    setState({ open: true, title, source, brochure });
  }, []);

  const closeEnquiry = useCallback(() => setState((s) => ({ ...s, open: false })), []);

  const value = useMemo(
    () => ({ ...state, campaignKey: String(campaignKey), openEnquiry, closeEnquiry }),
    [state, campaignKey, openEnquiry, closeEnquiry],
  );

  return <EnquiryModalContext.Provider value={value}>{children}</EnquiryModalContext.Provider>;
}

export function useEnquiryModal() {
  const ctx = useContext(EnquiryModalContext);
  if (!ctx) throw new Error("useEnquiryModal must be used inside <EnquiryModalProvider>");
  return ctx;
}
