import ThankYouView from "@/eld-g-noida/components/ThankYouView";
import ThankYouAnalytics from "@/eld-g-noida/components/ThankYouAnalytics";
import { landingPathFor } from "@/eld-g-noida/config/campaigns";

export const metadata = {
  title: "Thank You | Eldeco Greater Noida",
  robots: { index: false, follow: false },
};

/** Thank-you page for the main (Google) page — tags from config/thankYouScripts.js → "home". */
export default function EldecoGreaterNoidaThankYou() {
  return (
    <>
      <ThankYouAnalytics campaignKey="home" />
      <ThankYouView landingPath={landingPathFor("home")} />
    </>
  );
}
