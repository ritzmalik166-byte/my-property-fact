import ThankYouView from "@/eldeco-greater-noida/components/ThankYouView";
import ThankYouAnalytics from "@/eldeco-greater-noida/components/ThankYouAnalytics";

export const metadata = { robots: { index: false, follow: false } };

/** Thank-you page for the main (Google) landing page — tags from config/thankYouScripts.js → "home". */
export default function EldecoGreaterNoidaThankYou() {
  return (
    <>
      <ThankYouAnalytics campaignKey="home" />
      <ThankYouView landingPath="/eldeco-greater-noida" />
    </>
  );
}
