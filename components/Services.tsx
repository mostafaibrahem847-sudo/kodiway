import { useTranslations } from "next-intl";
import styles from "./Services.module.css";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "./Icons";

export default function Services() {
  const t = useTranslations("services");
  const services = t.raw("items") as { title: string; body: string }[];

  return (
    <section id="services" className={styles.section} aria-labelledby="services-title">
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.intro}>
            <span className="eyebrow eyebrow--quiet" data-reveal="fade">
              {t("eyebrow")}
            </span>
            <h2 id="services-title" className={styles.title} data-reveal="scale">
              {t("titleLine1")}
              <br />
              <em>{t("titleLine2")}</em>
            </h2>
            <p className={styles.copy} data-reveal>
              {t("copy")}
            </p>
            <a href="#contact" className="link-underline" data-reveal="fade">
              {t("link")}
              <ArrowUpRight width={14} height={14} data-dir="rtl" />
            </a>
          </div>

          <ol className={styles.list}>
            {services.map((service, i) => (
              <li
                key={service.title}
                data-reveal
                style={{ "--reveal-delay": `${i * 70}ms` } as CSSProperties}
              >
                <a href="#contact" className={styles.row}>
                  <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={styles.rowBody}>
                    <span className={styles.rowTitle}>{service.title}</span>
                    <span className={styles.rowCopy}>{service.body}</span>
                  </span>
                  <span className={styles.rowArrow}>
                    <ArrowUpRight width={16} height={16} data-dir="rtl" />
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
