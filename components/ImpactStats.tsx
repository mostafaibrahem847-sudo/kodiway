import { useTranslations } from "next-intl";
import styles from "./ImpactStats.module.css";
import type { CSSProperties } from "react";
import CountUp from "./CountUp";
import { ArrowUpRight } from "./Icons";
import { statFigures } from "@/data/site";

export default function ImpactStats() {
  const t = useTranslations("impact");
  const labels = t.raw("stats") as { label: string }[];

  return (
    <section id="impact" className={styles.section} aria-labelledby="impact-title">
      <div className="container">
        <div className={styles.top}>
          <span className="eyebrow" data-reveal="fade">
            {t("eyebrow")}
          </span>
          <h2 id="impact-title" className="sr-only">
            {t("title")}
          </h2>
          <p className={styles.note} data-reveal="fade">
            {t("note")}
          </p>
        </div>

        <dl className={styles.grid}>
          {statFigures.map((stat, i) => (
            <div
              key={labels[i]?.label ?? i}
              className={styles.stat}
              data-reveal
              style={{ "--reveal-delay": `${i * 90}ms` } as CSSProperties}
            >
              <dt className={styles.label}>
                {(labels[i]?.label ?? "").split("\n").map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </dt>
              <dd className={styles.value}>
                <CountUp
                  value={stat.value}
                  decimals={stat.decimals}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                />
              </dd>
              <span className={styles.rule} aria-hidden="true" />
            </div>
          ))}
        </dl>

        <div className={styles.foot} data-reveal="fade">
          <p>{t("foot")}</p>
          <a href="#network" className="link-underline">
            {t("link")}
            <ArrowUpRight width={14} height={14} data-dir="rtl" />
          </a>
        </div>
      </div>
    </section>
  );
}
