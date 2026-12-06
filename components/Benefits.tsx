import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import styles from "./Benefits.module.css";
import { BenefitIcon } from "./Icons";
import type { benefitMeta } from "@/data/site";

type Meta = (typeof benefitMeta)[number];

type BenefitCopy = {
  id: string;
  eyebrow: string;
  titleLead: string;
  titleStrong: string;
  intro: string;
  items: { title: string; body: string }[];
  imageAlt: string;
  cardLink: string;
  caption: string;
};

export default function Benefits({ meta, index }: { meta: Meta; index: number }) {
  const t = useTranslations("benefits");
  const blocks = t.raw("blocks") as BenefitCopy[];
  const copy = blocks.find((block) => block.id === meta.id) ?? blocks[0];

  return (
    <section id={meta.id} className={`${styles.section} ${meta.reverse ? styles.reverse : ""}`}>
      <div className={styles.grid}>
        <article
          className={`${styles.card} ${meta.tone === "forest" ? styles.forest : styles.cream}`}
        >
          <header className={styles.head}>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowRule} aria-hidden="true" />
              {copy.eyebrow}
            </p>
            <h2 className={styles.title} data-reveal="scale">
              {copy.titleLead} <strong>{copy.titleStrong}</strong>
            </h2>
            <p
              className={styles.intro}
              data-reveal
              style={{ "--reveal-delay": "90ms" } as CSSProperties}
            >
              {copy.intro}
            </p>
          </header>

          <ul className={styles.items}>
            {copy.items.map((item, i) => (
              <li
                key={item.title}
                className={styles.item}
                data-reveal
                style={{ "--reveal-delay": `${140 + i * 80}ms` } as CSSProperties}
              >
                <span className={styles.icon}>
                  <BenefitIcon name={meta.icons[i]} width={30} height={30} />
                </span>
                <div className={styles.itemCopy}>
                  <h3 className={styles.itemTitle}>{item.title}</h3>
                  <p className={styles.itemBody}>{item.body}</p>
                </div>
              </li>
            ))}
          </ul>

          <a href="#contact" className={styles.cardLink}>
            {copy.cardLink}
            <span aria-hidden="true">↗</span>
          </a>
        </article>

        <figure className={styles.media} data-reveal="scale">
          <div className={styles.mediaInner}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={meta.image} alt={copy.imageAlt} loading="lazy" decoding="async" />
          </div>
          <figcaption className={styles.caption}>
            <span className={styles.captionIndex}>{String(index + 1).padStart(2, "0")}</span>
            {copy.caption}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
