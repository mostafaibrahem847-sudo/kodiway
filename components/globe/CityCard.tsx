"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { gsap } from "../motion/gsap";
import styles from "./globe.module.css";

export type CityCopy = {
  slug: string;
  city: string;
  country: string;
  role: string;
  focus: string;
  hectares: string;
  since: string;
};

type Props = {
  city: CityCopy;
  index: number;
  coords: string;
  active: boolean;
  pinned: boolean;
  onPreview: (slug: string | null) => void;
  onToggle: (slug: string) => void;
};

/**
 * A city card that fills with lime on hover/focus (GSAP, not CSS) and drives
 * the globe through the parent's preview callback.
 */
export default function CityCard({
  city,
  index,
  coords,
  active,
  pinned,
  onPreview,
  onToggle,
}: Props) {
  const t = useTranslations("globe");
  const cardRef = useRef<HTMLButtonElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fill = fillRef.current;
    const card = cardRef.current;
    if (!fill || !card) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    gsap.to(fill, {
      scaleY: active ? 1 : 0,
      duration: reduce ? 0 : active ? 0.65 : 0.45,
      ease: active ? "power3.out" : "power3.inOut",
      overwrite: true,
    });
    gsap.to(card, {
      y: active ? -2 : 0,
      duration: reduce ? 0 : 0.45,
      ease: "power2.out",
      overwrite: true,
    });
  }, [active]);

  return (
    <li className={styles.cardItem}>
      <button
        ref={cardRef}
        type="button"
        className={`${styles.card} ${active ? styles.cardActive : ""}`}
        aria-pressed={pinned}
        onMouseEnter={() => onPreview(city.slug)}
        onMouseLeave={() => onPreview(null)}
        onFocus={() => onPreview(city.slug)}
        onBlur={() => onPreview(null)}
        onClick={() => onToggle(city.slug)}
      >
        <span className={styles.fill} ref={fillRef} aria-hidden="true" />

        <span className={styles.cardTop}>
          <span className={styles.cardIndex}>{String(index + 1).padStart(2, "0")}</span>
          <span className={styles.cardCoords} dir="ltr">
            {coords}
          </span>
        </span>

        <span className={styles.cardCity}>{city.city}</span>
        <span className={styles.cardMetric}>{city.hectares}</span>

        <span className={styles.cardMeta}>
          {city.country} · {city.role} · {t("since")} {city.since}
        </span>
      </button>
    </li>
  );
}
