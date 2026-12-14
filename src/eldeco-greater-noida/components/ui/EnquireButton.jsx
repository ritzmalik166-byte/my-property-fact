"use client";

import { useEnquiry } from "@/eldeco-greater-noida/context/EnquiryContext";

/** Any CTA that opens the enquiry modal. Usable from server components. */
export default function EnquireButton({
  title = "Book a Site Visit",
  source,
  className = "s3-cta s3-cta--gold",
  children,
  ...rest
}) {
  const { openEnquiry } = useEnquiry();
  return (
    <button type="button" className={className} onClick={() => openEnquiry(title, source || title)} {...rest}>
      {children}
    </button>
  );
}
