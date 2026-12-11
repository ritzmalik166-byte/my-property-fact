"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

const EnquiryContext = createContext(null);

export function EnquiryProvider({ children }) {
  const [state, setState] = useState({ open: false, title: "", source: "" });

  const openEnquiry = useCallback((title = "Book a Site Visit", source = "General Enquiry") => {
    setState({ open: true, title, source });
  }, []);

  const closeEnquiry = useCallback(() => {
    setState((s) => ({ ...s, open: false }));
  }, []);

  const value = useMemo(
    () => ({ ...state, openEnquiry, closeEnquiry }),
    [state, openEnquiry, closeEnquiry],
  );

  return <EnquiryContext.Provider value={value}>{children}</EnquiryContext.Provider>;
}

export function useEnquiry() {
  const ctx = useContext(EnquiryContext);
  if (!ctx) throw new Error("useEnquiry must be used inside <EnquiryProvider>");
  return ctx;
}
