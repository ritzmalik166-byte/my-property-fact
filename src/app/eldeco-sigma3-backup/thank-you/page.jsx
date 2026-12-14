import ThankYouView from "@/eldeco-sigma3/components/ThankYouView";
import ThankYouAnalytics from "@/eldeco-sigma3/components/ThankYouAnalytics";

export const metadata = { robots: { index: false, follow: false } };

/** Thank-you page for the main (Google) landing page — tags from config/thankYouScripts.js → "home". */
export default function EldecoSigma3ThankYou() {
  return (
    <>
      <ThankYouAnalytics campaignKey="home" />
      <ThankYouView landingPath="/eldeco-sigma3-backup" />
    </>
  );
}
