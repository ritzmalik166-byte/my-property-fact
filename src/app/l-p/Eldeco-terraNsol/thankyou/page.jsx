"use client";

import Image from "next/image";
import Script from "next/script";
import { useEffect, useState } from "react";
import { BASE_PATH } from "../config/paths";
import { RETURN_SECTIONS } from "../lib/leadUnlock";
import { images } from "../assets";
import styles from "./thankyou.module.css";

/** Thank-you page for /l-p/Eldeco-terraNsol — redirects back after 5 seconds. */
export default function ThankYouPage() {
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [backHref, setBackHref] = useState(BASE_PATH);

  // ?return=location → back to that section of the landing page (allow-listed)
  useEffect(() => {
    const section = new URLSearchParams(window.location.search).get("return");
    if (section && RETURN_SECTIONS.includes(section)) setBackHref(`${BASE_PATH}#${section}`);
  }, []);

  useEffect(() => {
    if (secondsLeft === 0) {
      window.location.href = backHref;
      return undefined;
    }
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft, backHref]);

  return (
    <>
      {/* Google tag (gtag.js) - Google Ads */}
      <Script src="https://www.googletagmanager.com/gtag/js?id=AW-17892647835" strategy="afterInteractive" />
      {/* Event snippet for Eldeco Terra & Sol Submit lead form conversion page */}
      <Script
        id="gtag-ets-submit-lead-conversion"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'AW-17892647835');
            gtag('event', 'conversion', {
              'send_to': 'AW-17892647835/R2h7CIDYta0cEJvH8NNC',
              'value': 0.0,
              'currency': 'INR'
            });
          `,
        }}
      />
    <main className={styles.page}>
      <div className={styles.card}>
        <Image src={images.logo} alt="Eldeco Terra & Sol" className={styles.logo} priority />
        <span className={styles.tag}>ENQUIRY SUBMITTED</span>
        <h1 className={styles.title}>Thank you!</h1>
        <p className={styles.text}>
          Your enquiry for Eldeco Terra &amp; Sol has been received. Our property expert will call you shortly with the
          latest price list and offers.
        </p>
        <div className={styles.counter} aria-live="polite">
          {secondsLeft}
        </div>
        <p className={styles.small}>
          Returning to the project page in {secondsLeft} {secondsLeft === 1 ? "second" : "seconds"}.
        </p>
        <a href={backHref} className={`ets-water ${styles.button}`}>
          Back to Eldeco Terra &amp; Sol
        </a>
      </div>
    </main>
    </>
  );
}
