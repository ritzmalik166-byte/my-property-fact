import Script from "next/script";
import { getLandingScripts } from "@/eld-g-noida/config/thankYouScripts";

/**
 * Tags for the landing page itself, from `landingScripts` in
 * config/thankYouScripts.js. Today only /eldeco-greater-noida/6 (Taboola)
 * loads the Taboola pixel; every other page renders nothing.
 * Server component (like ThankYouAnalytics), rendered from the route page, so
 * the script is in the page's server HTML/source. Keep it out of the
 * "use client" LandingPage, or the script only exists in the browser bundle.
 */
export default function LandingAnalytics({ campaignKey = "home" }) {
  const { taboola } = getLandingScripts(campaignKey);
  if (!taboola.length) return null;

  const body = `window._tfa=window._tfa||[];
${taboola.map((t) => `window._tfa.push({notify:'event',name:'page_view',id:${JSON.stringify(Number(t.id) || t.id)}});`).join("\n")}
!function(t,f,a,x){if(!document.getElementById(x)){t.async=1;t.src=a;t.id=x;f.parentNode.insertBefore(t,f);}}(document.createElement('script'),document.getElementsByTagName('script')[0],${JSON.stringify(`//cdn.taboola.com/libtrc/unip/${taboola[0].id}/tfa.js`)},'tb_tfa_script');`;

  return (
    <Script id={`egn-lp-${campaignKey}-taboola`} strategy="afterInteractive">
      {body}
    </Script>
  );
}
