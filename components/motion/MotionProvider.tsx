"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { usePathname } from "@/i18n/navigation";
import { gsap, ScrollTrigger, useGSAP } from "./gsap";
import { setLenis } from "./lenis";

const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * Site-wide motion layer:
 *  - Lenis smooth scrolling, synchronised with ScrollTrigger on one ticker.
 *  - Hash links routed through Lenis with the fixed-header offset.
 *  - One GSAP reveal timeline per `[data-reveal]` element (replacing the
 *    original IntersectionObserver pass).
 *
 * Everything is reverted on unmount: ticker callback removed, Lenis destroyed,
 * tween context reverted. Reduced motion keeps the static document.
 */
export default function MotionProvider() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia(REDUCED).matches) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as Element | null)?.closest?.(
        'a[href^="#"]'
      ) as HTMLAnchorElement | null;
      if (!anchor) return;

      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;

      const target = document.querySelector(hash);
      if (!(target instanceof HTMLElement)) return;

      event.preventDefault();
      // The mobile sheet locks body overflow; release it before travelling.
      document.body.style.overflow = "";
      lenis.scrollTo(target, { offset: -96, duration: 1.35 });
      window.history.replaceState(null, "", hash);
    };

    document.addEventListener("click", onClick);

    // Fonts change line lengths; recalculate trigger positions once ready.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  useGSAP(
    () => {
      const targets = gsap.utils.toArray<HTMLElement>("[data-reveal]");

      if (window.matchMedia(REDUCED).matches) {
        targets.forEach((el) => el.classList.add("is-visible"));
        return;
      }

      targets.forEach((el) => {
        const delay =
          Number.parseFloat(
            getComputedStyle(el).getPropertyValue("--reveal-delay")
          ) || 0;
        const kind = el.dataset.reveal;
        const from: gsap.TweenVars = { opacity: 0, y: 28 };
        if (kind === "scale") from.scale = 0.965;
        if (kind === "fade") from.y = 0;

        // Inline styles win over the stylesheet's hidden state, and the class
        // keeps the element visible if the context is reverted later.
        el.classList.add("is-visible");

        gsap.fromTo(el, from, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1,
          ease: "power3.out",
          delay: delay / 1000,
          overwrite: "auto",
          scrollTrigger: {
            trigger: el,
            start: "top 92%",
            once: true,
          },
        });
      });

      ScrollTrigger.refresh();
    },
    { dependencies: [pathname], revertOnUpdate: true }
  );

  return null;
}
