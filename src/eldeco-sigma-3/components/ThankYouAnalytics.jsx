import Script from "next/script";
import { thankYouScripts } from "@/eldeco-sigma-3/config/lead";

/**
 * Fires the Google Ads / Meta Pixel conversion tags configured in
 * config/lead.js → thankYouScripts. Renders nothing while no ids are set.
 */
export default function ThankYouAnalytics() {
  const { google, meta } = thankYouScripts;

  const gtagBody = google.length
    ? `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=window.gtag||gtag;
gtag('js',new Date());
${google.map((g) => `gtag('config',${JSON.stringify(g.id)});`).join("\n")}
${google
  .filter((g) => g.sendTo)
  .map((g) => `gtag('event','conversion',{send_to:${JSON.stringify(g.sendTo)}});`)
  .join("\n")}`
    : "";

  const pixelBody = meta.length
    ? `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
${meta.map((m) => `fbq('init',${JSON.stringify(m.pixelId)});`).join("\n")}
fbq('track','PageView');
${meta.map((m) => `fbq('trackSingle',${JSON.stringify(m.pixelId)},${JSON.stringify(m.event || "Lead")});`).join("\n")}`
    : "";

  return (
    <>
      {google.length ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${google[0].id}`} strategy="afterInteractive" />
          <Script id="sg-ty-gtag" strategy="afterInteractive">
            {gtagBody}
          </Script>
        </>
      ) : null}
      {meta.length ? (
        <Script id="sg-ty-pixel" strategy="afterInteractive">
          {pixelBody}
        </Script>
      ) : null}
    </>
  );
}
