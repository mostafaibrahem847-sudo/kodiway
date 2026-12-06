"use client";

import { useTranslations } from "next-intl";
import styles from "./globe.module.css";
import { useGlobeScene } from "./useGlobeScene";

/**
 * Canvas host. Keeps Three.js out of the section component and renders a
 * static graticule orb when WebGL is unavailable.
 */
export default function GlobeCanvas({ activeSlug }: { activeSlug: string | null }) {
  const t = useTranslations("globe");
  const { canvasRef, wrapRef, failed } = useGlobeScene(activeSlug);

  return (
    <div className={styles.canvasWrap} ref={wrapRef}>
      <div className={styles.haloGlow} aria-hidden="true" />
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />

      {failed ? (
        <div className={styles.fallback} role="img" aria-label={t("failed")}>
          <svg viewBox="0 0 220 220" fill="none" aria-hidden="true">
            <circle cx="110" cy="110" r="82" stroke="currentColor" strokeOpacity="0.45" />
            <ellipse cx="110" cy="110" rx="34" ry="82" stroke="currentColor" strokeOpacity="0.3" />
            <ellipse cx="110" cy="110" rx="63" ry="82" stroke="currentColor" strokeOpacity="0.18" />
            <path d="M28 110h164" stroke="currentColor" strokeOpacity="0.22" />
            <path d="M46 70h128M46 150h128" stroke="currentColor" strokeOpacity="0.14" />
            <g fill="var(--gold)">
              <circle cx="118" cy="72" r="3" />
              <circle cx="128" cy="116" r="3" />
              <circle cx="92" cy="142" r="3" />
              <circle cx="76" cy="86" r="3" />
              <circle cx="143" cy="96" r="3" />
              <circle cx="150" cy="142" r="3" />
            </g>
            <g fill="none" stroke="var(--gold)" strokeOpacity="0.4">
              <circle cx="118" cy="72" r="9" />
              <circle cx="128" cy="116" r="9" />
              <circle cx="92" cy="142" r="9" />
            </g>
          </svg>
          <p>{t("failed")}</p>
        </div>
      ) : null}
    </div>
  );
}
