import { notFound, permanentRedirect } from "next/navigation";
import LandingPage from "@/eld-g-noida/components/LandingPage";
import LandingAnalytics from "@/eld-g-noida/components/LandingAnalytics";
import { BASE_PATH, MAIN_PAGE_ALIAS, PAGE_KEYS, isCampaignKey } from "@/eld-g-noida/config/campaigns";

/** Only /eldeco-greater-noida/1 (→ main page) and /2 … /10 exist (config/campaigns.js). */
export const dynamicParams = false;

export function generateStaticParams() {
  return [MAIN_PAGE_ALIAS, ...PAGE_KEYS].map((variant) => ({ variant }));
}

/** Campaign copies of the main page: keep them out of search and point canonical at the main page. */
export const metadata = {
  alternates: { canonical: "/eldeco-greater-noida" },
  robots: { index: false, follow: false },
};

export default async function EldecoGreaterNoidaCampaignPage({ params }) {
  const { variant } = await params;
  // Page 1 is the main page itself.
  if (variant === MAIN_PAGE_ALIAS) permanentRedirect(BASE_PATH);
  if (variant === "home" || !isCampaignKey(variant)) notFound();
  return (
    <>
      <LandingPage campaignKey={variant} />
      <LandingAnalytics campaignKey={variant} />
    </>
  );
}
