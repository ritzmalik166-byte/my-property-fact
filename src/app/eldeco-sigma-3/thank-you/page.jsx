import ThankYouView from "@/eldeco-sigma-3/components/ThankYouView";
import ThankYouAnalytics from "@/eldeco-sigma-3/components/ThankYouAnalytics";

export const metadata = {
  title: "Thank You | Eldeco Sigma 3",
  robots: { index: false, follow: false },
};

export default function EldecoSigma3GreenThankYou() {
  return (
    <>
      <ThankYouAnalytics />
      <ThankYouView />
    </>
  );
}
