import "server-only";
import { getEntry, isVisible } from "@/content/load";
import { isIndexable } from "@/seo/site";

export const gaId = () => (isIndexable() ? process.env.NEXT_PUBLIC_GA_ID || undefined : undefined);

export function privacyHref() {
  const e = getEntry("legal", "privacy");
  return e && isVisible(e) ? e.url : undefined;
}
