import { notFound } from "next/navigation";
import ThankYouView from "@/eld-g-noida/components/ThankYouView";
import ThankYouAnalytics from "@/eld-g-noida/components/ThankYouAnalytics";
import { PAGE_KEYS, isCampaignKey, landingPathFor } from "@/eld-g-noida/config/campaigns";

export const dynamicParams = false;

export function generateStaticParams() {
  return PAGE_KEYS.map((variant) => ({ variant }));
}

export const metadata = {
  title: "Thank You | Eldeco Greater Noida",
  robots: { index: false, follow: false },
};

/** Per-campaign thank-you page — its tags come from config/thankYouScripts.js[variant]. */
export default async function EldecoGreaterNoidaCampaignThankYou({ params }) {
  const { variant } = await params;
  if (variant === "home" || !isCampaignKey(variant)) notFound();
  return (
    <>
      <ThankYouAnalytics campaignKey={variant} />
      <ThankYouView landingPath={landingPathFor(variant)} />
    </>
  );
}
