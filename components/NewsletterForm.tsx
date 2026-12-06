"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import styles from "./NewsletterForm.module.css";
import { ArrowRight } from "./Icons";

type Status = "idle" | "loading" | "done" | "error";

export default function NewsletterForm() {
  const t = useTranslations("newsletter");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [errorKey, setErrorKey] = useState<"errorEmail" | "errorConsent" | "">("");

  const error = errorKey ? t(errorKey) : "";

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorKey("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setStatus("error");
      setErrorKey("errorEmail");
      return;
    }
    if (!consent) {
      setStatus("error");
      setErrorKey("errorConsent");
      return;
    }

    // Frontend-only demo: no request is made.
    setStatus("loading");
    window.setTimeout(() => setStatus("done"), 550);
  };

  if (status === "done") {
    return (
      <div className={styles.success} role="status">
        <span className={styles.check} aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="m4 12.5 5.5 5.5L20 6" />
          </svg>
        </span>
        <div>
          <strong>{t("successTitle")}</strong>
          <p>{t("successBody")}</p>
        </div>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <label htmlFor="newsletter-email" className="sr-only">
        {t("emailLabel")}
      </label>
      <div className={`${styles.field} ${errorKey === "errorEmail" ? styles.fieldError : ""}`}>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t("placeholder")}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") setStatus("idle");
          }}
          aria-invalid={errorKey === "errorEmail"}
          aria-describedby="newsletter-error"
          className={styles.input}
        />
        <button type="submit" className={styles.submit} disabled={status === "loading"}>
          <span className={styles.submitLabel}>{t("subscribe")}</span>
          <span className={styles.submitIcon}>
            <ArrowRight width={16} height={16} data-dir="rtl" />
          </span>
        </button>
      </div>

      <label className={styles.consent}>
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => {
            setConsent(e.target.checked);
            if (status === "error") setStatus("idle");
          }}
        />
        <span className={styles.box} aria-hidden="true">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="m4 12.5 5.5 5.5L20 6" />
          </svg>
        </span>
        <span>{t("consent")}</span>
      </label>

      <p className={styles.note}>{t("note")}</p>

      <p id="newsletter-error" className={styles.error} role="alert" aria-live="polite">
        {status === "error" ? error : ""}
      </p>
    </form>
  );
}