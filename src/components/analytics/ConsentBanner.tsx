"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { btnPrimary, btnSecondary } from "@/components/blocks";
import { CONSENT_EVENT, readConsent, setConsent } from "@/lib/analytics";
import { cn } from "@/lib/cn";

const subscribe = (cb: () => void) => {
  window.addEventListener(CONSENT_EVENT, cb);
  return () => window.removeEventListener(CONSENT_EVENT, cb);
};

export function ConsentBanner({ privacyHref }: { privacyHref?: string }) {
  const consent = useSyncExternalStore(subscribe, readConsent, () => "unknown" as const);
  if (consent !== null) return null;
  return (
    <div role="region" aria-label="Cookie choice" className="fixed inset-x-3 bottom-3 z-50 sm:inset-x-auto sm:start-5 sm:bottom-5 sm:max-w-[420px]">
      <div className="rounded-l bg-surface p-5 shadow-lift">
        <p className="text-small text-text-2">
          We use Google Analytics to see which pages help visitors. No ads, and we never sell data.
          {privacyHref ? (
            <>
              {" "}
              <Link href={privacyHref} className="text-accent-text underline">
                Privacy policy
              </Link>
            </>
          ) : null}
        </p>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => setConsent("granted")} className={cn(btnPrimary, "h-10 px-4 text-small")}>
            Allow analytics
          </button>
          <button type="button" onClick={() => setConsent("denied")} className={cn(btnSecondary, "h-10 px-4 text-small")}>
            No thanks
          </button>
        </div>
      </div>
    </div>
  );
}

export function CookieSettings() {
  return (
    <button type="button" onClick={() => setConsent(null)} className="text-text-2 hover:text-text">
      Cookie settings
    </button>
  );
}
