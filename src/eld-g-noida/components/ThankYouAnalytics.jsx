import Script from "next/script";
import { getThankYouScripts } from "@/eld-g-noida/config/thankYouScripts";

/**
 * Fires the Google Ads / Meta Pixel / Taboola tags mapped for this page in
 * config/thankYouScripts.js (keyed "home", "1" … "10"). Renders nothing while
 * no ids are set.
 */
export default function ThankYouAnalytics({ campaignKey = "home" }) {
  const { google, meta, taboola } = getThankYouScripts(campaignKey);
  const id = `egn-ty-${campaignKey}`;

  const gtagBody = google.length
    ? `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=window.gtag||gtag;
gtag('js',new Date());
${google.map((g) => `gtag('config',${JSON.stringify(g.id)});`).join("\n")}
${google
  .filter((g) => g.sendTo)
  .map((g) => {
    const params = { send_to: g.sendTo };
    if (g.value != null) params.value = g.value;
    if (g.currency) params.currency = g.currency;
    return `gtag('event','conversion',${JSON.stringify(params)});`;
  })
  .join("\n")}`
    : "";

  const pixelBody = meta.length
    ? `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
${meta.map((m) => `fbq('init',${JSON.stringify(m.pixelId)});`).join("\n")}
fbq('track','PageView');
${meta.map((m) => `fbq('trackSingle',${JSON.stringify(m.pixelId)},${JSON.stringify(m.event || "Lead")});`).join("\n")}`
    : "";

  const taboolaBody = taboola.length
    ? `window._tfa=window._tfa||[];
${taboola.map((t) => `window._tfa.push({notify:'event',name:'page_view',id:${JSON.stringify(Number(t.id) || t.id)}});`).join("\n")}
!function(t,f,a,x){if(!document.getElementById(x)){t.async=1;t.src=a;t.id=x;f.parentNode.insertBefore(t,f);}}(document.createElement('script'),document.getElementsByTagName('script')[0],${JSON.stringify(`//cdn.taboola.com/libtrc/unip/${taboola[0]?.id}/tfa.js`)},'tb_tfa_script');
${taboola
  .filter((t) => t.event)
  .map((t) => `window._tfa.push({notify:'event',name:${JSON.stringify(t.event)},id:${JSON.stringify(Number(t.id) || t.id)}});`)
  .join("\n")}`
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
        <Script id={`${id}-pixel`} strategy="afterInteractive">
          {pixelBody}
        </Script>
      ) : null}
      {taboola.length ? (
        <Script id={`${id}-taboola`} strategy="afterInteractive">
          {taboolaBody}
        </Script>
      ) : null}
    </>
  );
}
