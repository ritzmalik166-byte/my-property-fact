"use client";

import { useEffect, useState } from "react";
import ThirdPartyScripts from "./ThirdPartyScripts";

/**
 * Mount analytics after first user interaction or generous post-load idle so
 * GTM/FB/GA/Clarity never compete with hydration or mobile LCP/TBT.
 */
export default function ThirdPartyScriptsLoader() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let idleId;
    let timeoutId;

    const reveal = () => {
      if (cancelled) return;
      setReady(true);
    };

    const scheduleFallback = () => {
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(reveal, { timeout: 7500 });
      } else {
        timeoutId = window.setTimeout(reveal, 7500);
      }
    };

    const interactionEvents = ["pointerdown", "keydown", "touchstart", "scroll"];
    interactionEvents.forEach((evt) => {
      window.addEventListener(evt, reveal, { once: true, passive: true });
    });

    if (document.readyState === "complete") {
      scheduleFallback();
    } else {
      window.addEventListener("load", scheduleFallback, { once: true });
    }

    return () => {
      cancelled = true;
      interactionEvents.forEach((evt) => {
        window.removeEventListener(evt, reveal);
      });
      window.removeEventListener("load", scheduleFallback);
      if (typeof window.cancelIdleCallback === "function" && idleId) {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, []);

  if (!ready) return null;
  return <ThirdPartyScripts />;
}
