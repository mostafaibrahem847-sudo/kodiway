import { useTranslations } from "next-intl";
import styles from "./Network.module.css";
import { regionCodes } from "@/data/site";
import { ArrowUpRight } from "./Icons";
import GlobeSection from "./globe/GlobeSection";

type RegionCopy = { name: string; hectares: string };

/**
 * Global network: the interactive wireframe globe and field-site cards, then
 * the full sourced-region ledger underneath.
 */
export default function Network() {
  const t = useTranslations("network");
  const regions = t.raw("regions") as Record<string, RegionCopy>;
  const tableHead = t.raw("tableHead") as string[];

  return (
    <section id="network" className={styles.section} aria-labelledby="network-title">
      <div className="container">
        <div className={styles.head}>
          <div className={styles.headTop}>
            <span className="eyebrow eyebrow--quiet" data-reveal="fade">
              {t("eyebrow")}
            </span>
            <span className={styles.coords} data-reveal="fade">
              {t("coords")}
            </span>
          </div>

          <div className={styles.headGrid}>
            <h2 id="network-title" className={styles.title} data-reveal="scale">
              {t("titleLine1")}
              <br />
              <em>{t("titleLine2")}</em>
            </h2>
            <div className={styles.headCopy} data-reveal>
              <p>{t("copy")}</p>
              <a href="#contact" className="link-underline">
                {t("link")}
                <ArrowUpRight width={14} height={14} data-dir="rtl" />
              </a>
            </div>
          </div>
        </div>

        <GlobeSection />

        <div className={styles.regions} data-reveal>
          <div className={styles.regionsHead}>
            <span className={styles.regionsLabel}>{t("mapHead")}</span>
            <span className={styles.regionsCount}>09</span>
          </div>

          <div className={styles.tableHead} aria-hidden="true">
            <span />
            <span>{tableHead[0]}</span>
            <span>{tableHead[1]}</span>
            <span>{tableHead[2]}</span>
          </div>

          <ul className={styles.table}>
            {regionCodes.map((region, i) => (
              <li key={region.code}>
                <span className={styles.index}>{String(i + 1).padStart(2, "0")}</span>
                <span className={styles.regionName}>{regions[region.code]?.name}</span>
                <span className={styles.hectares}>{regions[region.code]?.hectares}</span>
                <span className={styles.since}>{region.since}</span>
              </li>
            ))}
          </ul>

          <p className={styles.tableNote}>{t("tableNote")}</p>
        </div>
      </div>
    </section>
  );
}
