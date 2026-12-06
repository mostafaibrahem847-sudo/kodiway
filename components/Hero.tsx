"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import styles from "./Hero.module.css";
import { ArrowDown, ArrowUpRight } from "./Icons";
import { gsap, SplitText, useGSAP } from "./motion/gsap";

export default function Hero() {
  const t = useTranslations("hero");
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const root = scope.current;
      if (!root) return;

      const q = gsap.utils.selector(root);
      const lines = q("[data-hero-line]") as HTMLElement[];
      const sub = q(`.${styles.sub}`)[0] as HTMLElement | undefined;
      const split = sub ? SplitText.create(sub, { type: "words", aria: "auto" }) : null;

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        delay: 0.1,
      });

      // The mask sits at 110% in CSS so nothing flashes before hydration; the
      // fromTo takes over the same pixel offset immediately and travels home.
      tl.from(q(`.${styles.kicker}`), { opacity: 0, y: 14, duration: 0.8 })
        .fromTo(
          lines,
          { y: (_i, el) => (el as HTMLElement).offsetHeight * 1.02 },
          { y: 0, duration: 1.15, stagger: 0.11 },
          "-=0.55"
        )
        .from(
          split ? split.words : [],
          { opacity: 0, yPercent: 45, duration: 0.8, stagger: 0.028 },
          "-=0.75"
        )
        .from(q(`.${styles.actions} > *`), { opacity: 0, y: 16, duration: 0.7, stagger: 0.08 }, "-=0.55")
        .from(q(`.${styles.bottom} > *`), { opacity: 0, duration: 0.8, stagger: 0.1 }, "-=0.35");

      // Slow parallax while the cream sheet rises over the poster.
      gsap.to(q(`.${styles.inner}`), {
        yPercent: -9,
        opacity: 0.35,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });

      return () => split?.revert();
    },
    { scope }
  );

  return (
    <section ref={scope} className={styles.wrap} aria-labelledby="hero-title">
      <div className={`${styles.frame} grain`}>
        {/* Poster layer. A CSS gradient sits underneath so the layout keeps its
            richness even if the generated artwork is missing. */}
        <div className={styles.poster} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/hero.svg"
            alt=""
            className={styles.posterImg}
            fetchPriority="high"
            decoding="async"
          />
        </div>

        <div className={styles.scrim} aria-hidden="true" />

        <p className={styles.sideNote} aria-hidden="true">
          {t("sideNote")}
        </p>

        <div className={styles.inner}>
          <p className={styles.kicker}>
            <span className={styles.kickerDot} />
            {t("kicker")}
          </p>

          <h1 id="hero-title" className={styles.title}>
            <span className={styles.titleLine}>
              <span data-hero-line>{t("titleLead")}</span>
            </span>
            <span className={styles.titleLine}>
              <span data-hero-line>
                <strong>{t("titleStrong")}</strong>
              </span>
            </span>
          </h1>

          <p className={styles.sub}>{t("sub")}</p>

          <div className={styles.actions}>
            <a className="btn btn--sky" href="#growers">
              {t("growerCta")}
            </a>
            <a className="btn" href="#buyers">
              {t("buyerCta")}
            </a>
          </div>
        </div>

        <div className={styles.bottom}>
          <a href="#intro" className={styles.scroll}>
            {t("scroll")}
            <span className={styles.scrollIcon}>
              <ArrowDown width={14} height={14} />
            </span>
          </a>

          <a href="#impact" className={styles.cornerLink}>
            {t("impactLink")}
            <ArrowUpRight width={14} height={14} data-dir="rtl" />
          </a>
        </div>
      </div>
    </section>
  );
}
