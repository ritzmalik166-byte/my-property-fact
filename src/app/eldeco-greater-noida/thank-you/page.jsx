import ThankYouView from "@/eld-g-noida/components/ThankYouView";
import ThankYouAnalytics from "@/eld-g-noida/components/ThankYouAnalytics";

export const metadata = {
  title: "Thank You | Eldeco Greater Noida",
  robots: { index: false, follow: false },
};

export default function EldecoGreaterNoidaThankYou() {
  return (
    <>
      <ThankYouAnalytics />
      <ThankYouView />
    </>
  );
}
