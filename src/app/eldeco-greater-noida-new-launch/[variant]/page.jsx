import { notFound } from "next/navigation";
import LandingPage from "@/eldeco-greater-noida/components/LandingPage";
import { PAGE_KEYS, isCampaignKey } from "@/eldeco-greater-noida/config/campaigns";

/** Only the pages listed in config/campaigns.js exist (/eldeco-greater-noida/1 … /10). */
export const dynamicParams = false;

export function generateStaticParams() {
  return PAGE_KEYS.map((variant) => ({ variant }));
}

/** Campaign copies of the home page: keep them out of search and point canonical at the main page. */
export const metadata = {
  alternates: { canonical: "/eldeco-greater-noida" },
  robots: { index: false, follow: false },
};

export default async function EldecoGreaterNoidaCampaignPage({ params }) {
  const { variant } = await params;
  if (variant === "home" || !isCampaignKey(variant)) notFound();
  return <LandingPage campaignKey={variant} />;
}
