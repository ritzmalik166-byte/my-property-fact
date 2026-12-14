import Script from "next/script";
import { getThankYouScripts } from "@/eldeco-greater-noida/config/thankYouScripts";

/**
 * Loads the Google (gtag) and/or Meta Pixel tags mapped for this page in
 * config/thankYouScripts.js. Renders nothing when no ids are configured.
 */
export default function ThankYouAnalytics({ campaignKey = "home" }) {
  const { google, meta } = getThankYouScripts(campaignKey);
  const id = `s3-ty-${campaignKey}`;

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
          <Script id={`${id}-gtag`} strategy="afterInteractive">
            {gtagBody}
          </Script>
        </>
      ) : null}
      {meta.length ? (
        <>
          <Script id={`${id}-pixel`} strategy="afterInteractive">
            {pixelBody}
          </Script>
          <noscript>
            {meta.map((m) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={m.pixelId}
                height="1"
                width="1"
                style={{ display: "none" }}
                alt=""
                src={`https://www.facebook.com/tr?id=${m.pixelId}&ev=${m.event || "Lead"}&noscript=1`}
              />
            ))}
          </noscript>
        </>
      ) : null}
    </>
  );
}
