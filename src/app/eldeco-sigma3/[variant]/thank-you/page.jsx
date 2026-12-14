import { notFound } from "next/navigation";
import ThankYouView from "@/eldeco-sigma3/components/ThankYouView";
import ThankYouAnalytics from "@/eldeco-sigma3/components/ThankYouAnalytics";
import { PAGE_KEYS, isCampaignKey, landingPathFor } from "@/eldeco-sigma3/config/campaigns";

export const dynamicParams = false;

export function generateStaticParams() {
  return PAGE_KEYS.map((variant) => ({ variant }));
}

export const metadata = { robots: { index: false, follow: false } };

/** Per-campaign thank-you page — its tags come from config/thankYouScripts.js[variant]. */
export default async function EldecoSigma3CampaignThankYou({ params }) {
  const { variant } = await params;
  if (variant === "home" || !isCampaignKey(variant)) notFound();
  return (
    <>
      <ThankYouAnalytics campaignKey={variant} />
      <ThankYouView landingPath={landingPathFor(variant)} />
    </>
  );
}
