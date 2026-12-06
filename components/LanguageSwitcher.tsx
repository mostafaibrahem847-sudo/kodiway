"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { locales, localeNames, type Locale } from "@/i18n/routing";
import { Check, Globe } from "./Icons";
import styles from "./LanguageSwitcher.module.css";

type Props = {
  /** "bar" sits in the desktop header, "sheet" fills a row in the mobile sheet. */
  variant?: "bar" | "sheet";
};

/**
 * Language menu. Every locale is a real, statically generated route, so the
 * switch is a client-side navigation that keeps the current path and hash.
 */
export default function LanguageSwitcher({ variant = "bar" }: Props) {
  const locale = useLocale() as Locale;
  const t = useTranslations("a11y");
  const tLocale = useTranslations("locale");
  const pathname = usePathname();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointer = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (next: Locale) => {
    setOpen(false);
    if (next === locale) return;
    const hash = window.location.hash;
    router.replace(`${pathname}${hash}`, { locale: next });
  };

  return (
    <div
      ref={wrapRef}
      className={`${styles.wrap} ${variant === "sheet" ? styles.sheet : ""}`}
    >
      <button
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={t("changeLanguage")}
        onClick={() => setOpen((value) => !value)}
      >
        <Globe width={15} height={15} className={styles.globe} />
        <span className={styles.code}>{locale.toUpperCase()}</span>
        <span className={styles.native}>{localeNames[locale].native}</span>
        <span className={`${styles.caret} ${open ? styles.caretOpen : ""}`} aria-hidden="true">
          <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
            <path d="M3 4.6 6 7.6l3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>

      <div className={`${styles.panel} ${open ? styles.panelOpen : ""}`}>
        <p className={styles.panelHead}>{tLocale("menuTitle")}</p>
        <ul className={styles.list} role="listbox" aria-label={t("languageMenu")}>
          {locales.map((code) => {
            const current = code === locale;
            return (
              <li key={code} role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={current}
                  className={`${styles.option} ${current ? styles.optionCurrent : ""}`}
                  lang={code}
                  dir={localeNames[code].dir}
                  onClick={() => choose(code)}
                >
                  <span className={styles.optionCode}>{code.toUpperCase()}</span>
                  <span className={styles.optionNames}>
                    <span className={styles.optionNative}>{localeNames[code].native}</span>
                    <span className={styles.optionEnglish}>{localeNames[code].english}</span>
                  </span>
                  <span className={styles.optionCheck} aria-hidden="true">
                    {current ? <Check width={14} height={14} /> : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
