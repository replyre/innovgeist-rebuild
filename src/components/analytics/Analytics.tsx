"use client";

import Script from "next/script";
import { useEffect, useSyncExternalStore } from "react";
import { CONSENT_EVENT, readConsent, track } from "@/lib/analytics";

const subscribe = (cb: () => void) => {
  window.addEventListener(CONSENT_EVENT, cb);
  return () => window.removeEventListener(CONSENT_EVENT, cb);
};

function useClickEvents(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const onClick = (ev: MouseEvent) => {
      const a = (ev.target as Element | null)?.closest?.("a");
      if (!a || a.dataset.analytics === "tool") return;
      const href = a.getAttribute("href") ?? "";
      const page = window.location.pathname;
      if (/wa\.me\/|api\.whatsapp\.com/.test(href)) track("whatsapp_click", { page, link_text: a.textContent?.trim().slice(0, 60) });
      else if (/^\/audit(?:[?#]|$)/.test(href) && page !== "/audit") track("audit_cta", { page, link_text: a.textContent?.trim().slice(0, 60) });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [enabled]);
}

export function Analytics({ gaId }: { gaId?: string }) {
  const consent = useSyncExternalStore(subscribe, readConsent, () => null);
  const on = Boolean(gaId) && consent === "granted";
  useClickEvents(on);
  if (!on) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true});`}
      </Script>
    </>
  );
}
