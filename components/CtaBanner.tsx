import { useTranslations } from "next-intl";
import styles from "./CtaBanner.module.css";
import { ArrowRight } from "./Icons";
import type { CSSProperties } from "react";

type StepCopy = { title: string; note: string; when: string };

export default function CtaBanner() {
  const t = useTranslations("cta");
  const steps = t.raw("steps") as StepCopy[];

  return (
    <section className={styles.section} aria-labelledby="cta-title">
      <div className={styles.rings} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <p className={styles.kicker} data-reveal="fade">
            {t("kicker")}
          </p>
          <h2 id="cta-title" className={styles.title} data-reveal="scale">
            {t("titleLead")} <em>{t("titleEm")}</em>
          </h2>
          <p
            className={styles.sub}
            data-reveal
            style={{ "--reveal-delay": "80ms" } as CSSProperties}
          >
            {t("sub")}
          </p>
          <div
            className={styles.actions}
            data-reveal
            style={{ "--reveal-delay": "160ms" } as CSSProperties}
          >
            <a href="#contact" className="btn-arrow">
              {t("primary")}
              <span className="btn-arrow__chip">
                <ArrowRight width={15} height={15} data-dir="rtl" />
              </span>
            </a>
            <a href="#impact" className={styles.secondary}>
              {t("secondary")}
            </a>
          </div>
        </div>

        <aside className={styles.ledger} data-reveal="scale">
          <div className={styles.ledgerHead}>
            <span>{t("ledgerHead")}</span>
            <span className={styles.ledgerTag}>{t("ledgerTag")}</span>
          </div>

          <ol className={styles.steps}>
            {steps.map((step, i) => (
              <li key={step.title}>
                <span className={styles.stepNum}>{String(i + 1).padStart(2, "0")}</span>
                <span className={styles.stepBody}>
                  <strong>{step.title}</strong>
                  <em>{step.note}</em>
                </span>
                <span className={styles.when}>{step.when}</span>
              </li>
            ))}
          </ol>

          <p className={styles.ledgerFoot}>{t("ledgerFoot")}</p>
        </aside>
      </div>
    </section>
  );
}
