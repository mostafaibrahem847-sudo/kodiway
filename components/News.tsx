import { useTranslations } from "next-intl";
import styles from "./News.module.css";
import { newsMeta } from "@/data/site";
import { ArrowUpRight } from "./Icons";

type NewsCopy = {
  category: string;
  date: string;
  title: string;
  excerpt: string;
  alt: string;
};

export default function News() {
  const t = useTranslations("news");
  const posts = t.raw("items") as NewsCopy[];

  return (
    <section id="notes" className={styles.section} aria-labelledby="notes-title">
      <div className="container">
        <div className={styles.head}>
          <div>
            <span className="eyebrow eyebrow--quiet" data-reveal="fade">
              {t("eyebrow")}
            </span>
            <h2 id="notes-title" className={styles.title} data-reveal="scale">
              {t("titleLine1")}
              <br />
              <em>{t("titleLine2")}</em>
            </h2>
          </div>
          <a href="#notes" className={`${styles.all} link-underline`} data-reveal="fade">
            {t("all")}
            <ArrowUpRight width={15} height={15} data-dir="rtl" />
          </a>
        </div>

        <div className={styles.grid}>
          {posts.map((post, i) => (
            <article
              key={post.title}
              className={styles.card}
              data-reveal
              style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}
            >
              <a href={newsMeta[i]?.href ?? "#notes"} className={styles.link}>
                <div className={styles.media}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={newsMeta[i]?.image}
                    alt={post.alt}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className={styles.tag}>{post.category}</span>
                </div>
                <div className={styles.body}>
                  <p className={styles.date}>{post.date}</p>
                  <h3 className={styles.cardTitle}>{post.title}</h3>
                  <p className={styles.excerpt}>{post.excerpt}</p>
                  <span className={styles.read}>
                    {t("read")}
                    <ArrowUpRight width={14} height={14} data-dir="rtl" />
                  </span>
                </div>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
