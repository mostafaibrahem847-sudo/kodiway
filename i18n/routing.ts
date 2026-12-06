import { defineRouting } from "next-intl/routing";

/**
 * Locale order is deliberate: English first, then Arabic (RTL), then the
 * European and Chinese markets. The first entry is also the default.
 */
export const locales = ["en", "ar", "de", "fr", "zh"] as const;
export type Locale = (typeof locales)[number];

export const localeNames: Record<Locale, { native: string; english: string; dir: "ltr" | "rtl" }> = {
  en: { native: "English", english: "English", dir: "ltr" },
  ar: { native: "العربية", english: "Arabic", dir: "rtl" },
  de: { native: "Deutsch", english: "German", dir: "ltr" },
  fr: { native: "Français", english: "French", dir: "ltr" },
  zh: { native: "中文", english: "Chinese", dir: "ltr" },
};

export const routing = defineRouting({
  locales,
  defaultLocale: "en",
  // Always show the locale in the URL: /en, /ar, /de, /fr, /zh.
  // Static export has no middleware, so every page is generated per locale.
  localePrefix: "always",
});
