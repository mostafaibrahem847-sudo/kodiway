"use client";

import { useEffect, useMemo, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { globeCities } from "@/data/globe";
import GlobeCanvas from "./GlobeCanvas";
import CityCard, { type CityCopy } from "./CityCard";
import styles from "./globe.module.css";

/**
 * The interactive block that sits inside the Network section: a filled-land
 * on one side, six field-site cards on the other. Hover/focus previews a site;
 * a click pins it so touch users can hold the state. Leaving resumes the spin.
 */
export default function GlobeSection() {
  const t = useTranslations("globe");
  const format = useFormatter();

  const [preview, setPreview] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);

  const active = preview ?? pinned;

  const cities = useMemo(() => {
    const copies = t.raw("cities") as CityCopy[];
    return globeCities
      .map((geo) => {
        const copy = copies.find((item) => item.slug === geo.slug);
        return copy ? { ...geo, ...copy } : null;
      })
      .filter((city): city is CityCopy & (typeof globeCities)[number] => city !== null);
  }, [t]);

  useEffect(() => {
    if (!pinned) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPinned(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pinned]);

  const activeCity = cities.find((city) => city.slug === active);

  const coordsFor = (lat: number, lon: number) => {
    const value = (n: number) =>
      format.number(Math.abs(n), {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    const latHemisphere = lat >= 0 ? t("hemispheres.north") : t("hemispheres.south");
    const lonHemisphere = lon >= 0 ? t("hemispheres.east") : t("hemispheres.west");
    return `${value(lat)}° ${latHemisphere} · ${value(lon)}° ${lonHemisphere}`;
  };

  const reset = () => {
    setPinned(null);
    setPreview(null);
  };

  return (
    <div className={styles.block}>
      <div className={styles.grid}>
        <div className={styles.stage}>
          <div className={styles.stageHead}>
            <span className={styles.stageLabel}>
              <span className={styles.liveDot} aria-hidden="true" />
              {t("stageLabel")}
            </span>
            <span className={styles.readout}>
              {activeCity ? (
                <>
                  <span className={styles.readoutLabel}>{t("readoutActive")}</span>
                  <strong>{activeCity.city}</strong>
                </>
              ) : (
                t("readoutIdle")
              )}
            </span>
          </div>

          <GlobeCanvas activeSlug={active} />

          <div className={styles.stageFoot}>
            <p className={styles.footText} aria-live="polite">
              {activeCity ? activeCity.focus : t("hint")}
            </p>
            {pinned ? (
              <button type="button" className={styles.reset} onClick={reset}>
                {t("reset")}
              </button>
            ) : (
              <span className={styles.sites}>{t("sites")}</span>
            )}
          </div>
        </div>

        <ul className={styles.cards} onMouseLeave={() => setPreview(null)}>
          {cities.map((city, index) => (
            <CityCard
              key={city.slug}
              city={city}
              index={index}
              coords={coordsFor(city.lat, city.lon)}
              active={active === city.slug}
              pinned={pinned === city.slug}
              onPreview={setPreview}
              onToggle={(slug) =>
                setPinned((current) => (current === slug ? null : slug))
              }
            />
          ))}
        </ul>
      </div>
    </div>
  );
}
