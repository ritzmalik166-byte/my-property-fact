"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { captureTracking } from "@/eldeco-greater-noida/lib/leadTracking";

const EnquiryContext = createContext(null);

/** `campaignKey` ("home", "1" … "10") decides where leads go — see config/campaigns.js. */
export function EnquiryProvider({ children, campaignKey = "home" }) {
  const [state, setState] = useState({ open: false, title: "", source: "" });

  useEffect(() => {
    captureTracking();
  }, []);

  const openEnquiry = useCallback((title = "Book a Site Visit", source = "General Enquiry") => {
    setState({ open: true, title, source });
  }, []);

  const closeEnquiry = useCallback(() => {
    setState((s) => ({ ...s, open: false }));
  }, []);

  const value = useMemo(
    () => ({ ...state, campaignKey: String(campaignKey), openEnquiry, closeEnquiry }),
    [state, campaignKey, openEnquiry, closeEnquiry],
  );

  return <EnquiryContext.Provider value={value}>{children}</EnquiryContext.Provider>;
}

export function useEnquiry() {
  const ctx = useContext(EnquiryContext);
  if (!ctx) throw new Error("useEnquiry must be used inside <EnquiryProvider>");
  return ctx;
}
