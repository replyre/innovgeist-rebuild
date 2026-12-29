export const LOCALES = ["en", "ar", "hi"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const ENABLED_LOCALES: Locale[] = ["en"];

export const LOCALE_META: Record<Locale, { label: string; native: string; dir: "ltr" | "rtl"; htmlLang: string }> = {
  en: { label: "English", native: "English", dir: "ltr", htmlLang: "en" },
  ar: { label: "Arabic", native: "العربية", dir: "rtl", htmlLang: "ar" },
  hi: { label: "Hindi", native: "हिन्दी", dir: "ltr", htmlLang: "hi" },
};

export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v);

export function localePath(lang: Locale, path: string) {
  if (/^https?:\/\//.test(path) || path.startsWith("#")) return path;
  if (lang === DEFAULT_LOCALE) return path;
  return path === "/" ? `/${lang}` : `/${lang}${path}`;
}
