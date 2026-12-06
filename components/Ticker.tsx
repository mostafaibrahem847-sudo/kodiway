import { useTranslations } from "next-intl";
import styles from "./Ticker.module.css";

type Props = { collapsed: boolean };

export default function Ticker({ collapsed }: Props) {
  const t = useTranslations("ticker");
  const items = t.raw("items") as string[];

  return (
    <div
      className={`${styles.ticker} ${collapsed ? styles.collapsed : ""}`}
      role="region"
      aria-label={t("label")}
    >
      <div className={styles.track}>
        {[0, 1].map((group) => (
          <div className={styles.group} key={group} aria-hidden={group === 1 || undefined}>
            {items.map((text) => (
              <span className={styles.item} key={`${group}-${text}`}>
                <span className={styles.dot} />
                {text}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className={styles.fade} aria-hidden="true" />
    </div>
  );
}