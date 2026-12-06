import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "../globals.css";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import MotionProvider from "@/components/motion/MotionProvider";

// Fonts are vendored into app/fonts (open-source, OFL) so the build is
// completely offline and no request is ever made to Google at runtime.
const fraunces = localFont({
  src: [
    { path: "../fonts/fraunces.woff2", style: "normal", weight: "100 900" },
    { path: "../fonts/fraunces-italic.woff2", style: "italic", weight: "100 900" },
  ],
  variable: "--font-fraunces",
  display: "swap",
  fallback: ["Iowan Old Style", "Georgia", "serif"],
});

const inter = localFont({
  src: "../fonts/inter.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "Arial", "sans-serif"],
});

const mono = localFont({
  src: "../fonts/jetbrains-mono.woff2",
  weight: "100 800",
  variable: "--font-mono-code",
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "Consolas", "monospace"],
});

// Arabic companions: Naskh for display type, Noto Sans Arabic for body copy.
// They are only pulled into the font stack when <html lang="ar">.
const arabicSans = localFont({
  src: "../fonts/noto-sans-arabic.woff2",
  weight: "100 900",
  variable: "--font-arabic",
  display: "swap",
  fallback: ["Noto Sans Arabic", "Segoe UI", "Arial", "sans-serif"],
});

const naskh = localFont({
  src: "../fonts/noto-naskh-arabic.woff2",
  weight: "400 700",
  variable: "--font-naskh",
  display: "swap",
  fallback: ["Noto Naskh Arabic", "Times New Roman", "serif"],
});

const ogLocales: Record<Locale, string> = {
  en: "en_US",
  ar: "ar_SA",
  de: "de_DE",
  fr: "fr_FR",
  zh: "zh_CN",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const languages = Object.fromEntries(
    routing.locales.map((l) => [l, `/${l}/`])
  );

  return {
    metadataBase: new URL("https://kodiaway.example"),
    title: t("title"),
    description: t("description"),
    keywords: t.raw("keywords") as string[],
    alternates: {
      canonical: `/${locale}/`,
      languages,
    },
    openGraph: {
      title: t("ogTitle"),
      description: t("ogDescription"),
      type: "website",
      locale: ogLocales[locale as Locale] ?? "en_US",
      siteName: "Kodiaway",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#00377A",
  width: "device-width",
  initialScale: 1,
};

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const t = await getTranslations("a11y");
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${fraunces.variable} ${inter.variable} ${mono.variable} ${arabicSans.variable} ${naskh.variable}`}
    >
      <body>
        <a className="skip-link sr-only" href="#main">
          {t("skip")}
        </a>
        <NextIntlClientProvider messages={messages}>
          {children}
          <MotionProvider />
        </NextIntlClientProvider>
        <noscript>
          <style>{`[data-reveal]{opacity:1 !important;transform:none !important}[data-hero-line]{transform:none !important}`}</style>
        </noscript>
      </body>
    </html>
  );
}
