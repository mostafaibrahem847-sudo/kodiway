import { useTranslations } from "next-intl";
import styles from "./Footer.module.css";
import Logo from "./Logo";
import NewsletterForm from "./NewsletterForm";
import { footerColumns, legalHrefs, socialLinks } from "@/data/site";
import { ArrowUpRight, Instagram, LinkedIn, Pin, XSocial, YouTube } from "./Icons";

const socialIcons = {
  linkedin: LinkedIn,
  instagram: Instagram,
  x: XSocial,
  youtube: YouTube,
} as const;

function HubMap({ label }: { label: string }) {
  return (
    <svg className={styles.map} viewBox="0 0 520 280" role="img" aria-label={label}>
      <g fill="rgba(243, 239, 227, 0.14)">
        {Array.from({ length: 22 }).map((_, row) =>
          Array.from({ length: 38 }).map((__, col) => (
            <circle key={`${row}-${col}`} cx={12 + col * 13.5} cy={10 + row * 12.5} r={1} />
          ))
        )}
      </g>

      <g fill="none" stroke="var(--gold)" strokeOpacity="0.4" strokeWidth="1">
        <path d="M300,120 Q240,60 160,74" strokeDasharray="2 5" />
        <path d="M300,120 Q210,140 120,178" strokeDasharray="2 5" />
        <path d="M300,120 Q330,70 392,58" strokeDasharray="2 5" />
        <path d="M300,120 Q350,160 420,204" strokeDasharray="2 5" />
      </g>

      <g>
        <circle cx="300" cy="120" r="26" fill="var(--gold)" fillOpacity="0.08" />
        <circle cx="300" cy="120" r="13" fill="var(--gold)" fillOpacity="0.14" />
        <circle cx="300" cy="120" r="4.4" fill="var(--gold)" />
      </g>

      <g fill="rgba(243, 239, 227, 0.6)">
        <circle cx="160" cy="74" r="2.4" />
        <circle cx="120" cy="178" r="2.4" />
        <circle cx="392" cy="58" r="2.4" />
        <circle cx="420" cy="204" r="2.4" />
      </g>

      <text
        x="316"
        y="112"
        fill="var(--cream)"
        fontSize="11"
        fontFamily="var(--font-mono)"
        letterSpacing="1.4"
      >
        ROTTERDAM
      </text>
      <text
        x="316"
        y="128"
        fill="rgba(243, 239, 227, 0.5)"
        fontSize="9"
        fontFamily="var(--font-mono)"
        letterSpacing="1.2"
      >
        51.92 N / 4.48 E
      </text>
    </svg>
  );
}

export default function Footer() {
  const t = useTranslations("footer");
  const a11y = useTranslations("a11y");

  const columns = t.raw("columns") as { id: string; title: string; links: string[] }[];
  const legal = t.raw("legalLinks") as string[];
  const address = t.raw("address") as string[];

  return (
    <footer id="contact" className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        {/* Newsletter + hub ------------------------------------------------ */}
        <div className={styles.top}>
          <div className={styles.newsletter}>
            <p className={styles.colTitle}>{t("newsletterLabel")}</p>
            <h2 className={styles.newsTitle}>
              {t("newsletterTitle")}
              <br />
              <em>{t("newsletterTitleEm")}</em>
            </h2>
            <p className={styles.newsCopy}>{t("newsletterCopy")}</p>
            <NewsletterForm />
          </div>

          <div className={styles.hub}>
            <div className={styles.hubHead}>
              <p className={styles.colTitle}>{t("hubTitle")}</p>
              <span className={styles.hubLive}>
                <i aria-hidden="true" /> {t("hubLive")}
              </span>
            </div>

            <div className={styles.hubMapWrap}>
              <HubMap label={a11y("hubMap")} />
            </div>

            <div className={styles.hubMeta}>
              <div>
                <p className={styles.hubCity}>{t("hubCity")}</p>
                <p className={styles.hubRole}>{t("hubRole")}</p>
              </div>
              <address className={styles.address}>
                {address.map((line) => (
                  <span key={line}>
                    {line}
                    <br />
                  </span>
                ))}
              </address>
            </div>

            <div className={styles.hubContact}>
              <a href="tel:+31100000000" dir="ltr">+31 (0)10 000 0000</a>
              <a href="mailto:hello@kodiaway.example" dir="ltr">hello@kodiaway.example</a>
            </div>
          </div>
        </div>

        {/* Brand + link columns ------------------------------------------- */}
        <div className={styles.middle}>
          <div className={styles.brandCol}>
            <Logo tone="light" />
            <p className={styles.statement}>{t("statement")}</p>
            <div className={styles.socials}>
              {socialLinks.map((social) => {
                const Icon = socialIcons[social.id];
                return (
                  <a key={social.id} href={social.href} aria-label={a11y(social.id)}>
                    <Icon width={17} height={17} />
                  </a>
                );
              })}
            </div>
          </div>

          <div className={styles.columns}>
            {columns.map((column, columnIndex) => {
              const config = footerColumns[columnIndex];
              return (
                <nav key={column.id} className={styles.column} aria-label={column.title}>
                  <p className={styles.columnTitle}>{column.title}</p>
                  <ul>
                    {column.links.map((label, linkIndex) => (
                      <li key={`${column.id}-${label}`}>
                        <a href={config?.hrefs[linkIndex] ?? "#top"}>{label}</a>
                      </li>
                    ))}
                  </ul>
                </nav>
              );
            })}
          </div>
        </div>

        {/* Legal ---------------------------------------------------------- */}
        <div className={styles.legal}>
          <p>{t("legal")}</p>
          <ul className={styles.legalLinks}>
            {legal.map((label, index) => (
              <li key={label}>
                <a href={legalHrefs[index] ?? "#terms"}>{label}</a>
              </li>
            ))}
          </ul>
          <a href="#top" className={styles.toTop}>
            {t("toTop")}
            <ArrowUpRight width={13} height={13} data-dir="rtl" />
          </a>
        </div>

        <div className={styles.credit}>
          <span>
            <Pin width={13} height={13} /> {t("credit")}
          </span>
          <span>{t("design")}</span>
        </div>
      </div>
    </footer>
  );
}