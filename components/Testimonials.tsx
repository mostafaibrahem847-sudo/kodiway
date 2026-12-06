"use client";

import { useCallback, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import styles from "./Testimonials.module.css";
import { ArrowRight } from "./Icons";

type TestimonialCopy = {
  quote: string;
  name: string;
  role: string;
  org: string;
  initials: string;
};

export default function Testimonials() {
  const t = useTranslations("testimonials");
  const a11y = useTranslations("a11y");
  const testimonials = t.raw("items") as TestimonialCopy[];

  const railRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, startX: 0, startLeft: 0, moved: 0 });
  const [progress, setProgress] = useState(0);

  const onScroll = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? Math.min(1, Math.abs(el.scrollLeft) / max) : 0);
  }, []);

  const scrollByCard = (dir: 1 | -1) => {
    const el = railRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const step = (card?.offsetWidth ?? 360) + 20;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollBy({ left: dir * step * (rtl ? -1 : 1), behavior: "smooth" });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = railRef.current;
    if (!el || e.pointerType === "touch") return;
    drag.current = { down: true, startX: e.clientX, startLeft: el.scrollLeft, moved: 0 };
    el.setPointerCapture(e.pointerId);
    el.classList.add(styles.dragging);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = railRef.current;
    if (!el || !drag.current.down) return;
    const dx = e.clientX - drag.current.startX;
    drag.current.moved = Math.abs(dx);
    el.scrollLeft = drag.current.startLeft - dx;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = railRef.current;
    if (!el || !drag.current.down) return;
    drag.current.down = false;
    el.classList.remove(styles.dragging);
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
  };

  return (
    <section id="partners" className={styles.section} aria-labelledby="partners-title">
      <div className={styles.bg} aria-hidden="true" />
      <div className={`container ${styles.head}`}>
        <div>
          <span className={`eyebrow ${styles.eyebrow}`} data-reveal="fade">
            {t("eyebrow")}
          </span>
          <h2 id="partners-title" className={styles.title} data-reveal="scale">
            {t("titleLine1")}
            <br />
            <em>{t("titleLine2")}</em>
          </h2>
        </div>

        <div className={styles.controls} data-reveal="fade">
          <button
            type="button"
            aria-label={a11y("prevTestimonial")}
            className={styles.control}
            onClick={() => scrollByCard(-1)}
          >
            <ArrowRight
              width={18}
              height={18}
              style={{ transform: "rotate(180deg)" }}
              data-dir="rtl"
            />
          </button>
          <button
            type="button"
            aria-label={a11y("nextTestimonial")}
            className={styles.control}
            onClick={() => scrollByCard(1)}
          >
            <ArrowRight width={18} height={18} data-dir="rtl" />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        className={styles.rail}
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        role="region"
        aria-label={a11y("testimonials")}
        tabIndex={0}
        data-lenis-prevent
      >
        {testimonials.map((item, i) => (
          <article
            key={item.name}
            data-card
            className={styles.card}
            style={{ "--reveal-delay": `${i * 70}ms` } as CSSProperties}
            data-reveal
          >
            <span className={styles.quoteMark} aria-hidden="true">
              “
            </span>
            <blockquote className={styles.quote}>{item.quote}</blockquote>

            <footer className={styles.author}>
              <span className={styles.avatar} aria-hidden="true">
                {item.initials}
              </span>
              <span className={styles.who}>
                <strong>{item.name}</strong>
                <span>{item.role}</span>
              </span>
            </footer>

            <div className={styles.org}>
              <span className={styles.orgMark} aria-hidden="true" />
              {item.org}
            </div>
          </article>
        ))}
      </div>

      <div className={`container ${styles.foot}`}>
        <div className={styles.progress} aria-hidden="true">
          <span style={{ transform: `scaleX(${0.04 + progress * 0.96})` }} />
        </div>
        <p className={styles.hint}>{t("hint")}</p>
      </div>
    </section>
  );
}
