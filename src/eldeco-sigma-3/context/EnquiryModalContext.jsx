"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { captureTracking } from "@/eldeco-sigma-3/lib/tracking";

const EnquiryModalContext = createContext(null);

export function EnquiryModalProvider({ children }) {
  const [state, setState] = useState({ open: false, title: "", source: "" });

  useEffect(() => {
    captureTracking();
  }, []);

  /** `title` is the modal heading; `source` tells the CRM which button opened it. */
  const openEnquiry = useCallback((title = "Enquire Now", source = title) => {
    setState({ open: true, title, source });
  }, []);

  const closeEnquiry = useCallback(() => setState((s) => ({ ...s, open: false })), []);

  const value = useMemo(() => ({ ...state, openEnquiry, closeEnquiry }), [state, openEnquiry, closeEnquiry]);

  return <EnquiryModalContext.Provider value={value}>{children}</EnquiryModalContext.Provider>;
}

export function useEnquiryModal() {
  const ctx = useContext(EnquiryModalContext);
  if (!ctx) throw new Error("useEnquiryModal must be used inside <EnquiryModalProvider>");
  return ctx;
}
