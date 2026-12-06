"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import styles from "./Navbar.module.css";
import Ticker from "./Ticker";
import Logo from "./Logo";
import LanguageSwitcher from "./LanguageSwitcher";
import { ArrowUpRight, ChevronDown, Close, LinkedIn, Instagram, XSocial } from "./Icons";
import { navConfig } from "@/data/site";
import { getLenis } from "./motion/lenis";

type NavItemCopy = {
  label: string;
  note?: string;
  children?: { label: string; note?: string }[];
};

/* ------------------------------------------------------------------ */
/* Desktop dropdown                                                    */
/* ------------------------------------------------------------------ */
function NavDropdown({
  label,
  items,
  season,
}: {
  label: string;
  items: { label: string; href: string; note?: string }[];
  season: string;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <li
      ref={wrapRef}
      className={styles.navItem}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!wrapRef.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        type="button"
        className={`${styles.navLink} ${open ? styles.navLinkOpen : ""}`}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
      >
        {label}
        <ChevronDown className={styles.chevron} width={13} height={13} />
      </button>

      <div className={`${styles.panel} ${open ? styles.panelOpen : ""}`}>
        <ul className={styles.panelList}>
          {items.map((item) => (
            <li key={item.label}>
              <Link className={styles.panelLink} href={item.href}>
                <span className={styles.panelLabel}>
                  {item.label}
                  <ArrowUpRight width={15} height={15} className={styles.panelArrow} data-dir="rtl" />
                </span>
                {item.note ? <span className={styles.panelNote}>{item.note}</span> : null}
              </Link>
            </li>
          ))}
        </ul>
        <div className={styles.panelFoot}>
          <span>{season}</span>
          <span className={styles.liveDot} aria-hidden="true" />
        </div>
      </div>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Navbar                                                              */
/* ------------------------------------------------------------------ */
export default function Navbar() {
  const t = useTranslations("nav");
  const a11y = useTranslations("a11y");
  const common = useTranslations("common");
  const items = t.raw("items") as NavItemCopy[];

  const [scrolled, setScrolled] = useState(false);
  const [solid, setSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      // Turn the header opaque once the hero has been covered by content.
      setSolid(y > window.innerHeight * 0.78);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Lock page scroll behind the mobile sheet: Lenis first, then the body.
  useEffect(() => {
    if (!menuOpen) return;

    const lenis = getLenis();
    const overflow = lenis ? getComputedStyle(document.body).overflow : null;
    lenis?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prev;
      lenis?.start();
      void overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const navList = items.map((item, index) => {
    const config = navConfig[index];
    if (item.children && config?.children) {
      return {
        label: item.label,
        items: item.children.map((child, childIndex) => ({
          label: child.label,
          note: child.note,
          href: config.children?.[childIndex]?.href ?? "#top",
        })),
      };
    }
    return { label: item.label, href: config?.href ?? "#top" };
  });

  const renderNavItem = (item: (typeof navList)[number]) =>
    "items" in item && item.items ? (
      <NavDropdown
        key={item.label}
        label={item.label}
        season={common("season")}
        items={item.items}
      />
    ) : (
      <li key={item.label} className={styles.navItem}>
        <Link className={styles.navLink} href={"href" in item ? item.href ?? "#top" : "#top"}>
          {item.label}
        </Link>
      </li>
    );

  // Links sit on both sides of the centred mark: four at the start, two at the
  // end next to the actions.
  const splitAt = Math.ceil(navList.length * 0.66);

  return (
    <>
      <Ticker collapsed={scrolled} />

      <header
        className={[
          styles.header,
          scrolled ? styles.scrolled : "",
          solid ? styles.solid : "",
        ].join(" ")}
        data-solid={solid ? "" : undefined}
      >
        <div className={styles.bar}>
          <Link href="#top" className={styles.brand} aria-label={a11y("home")}>
            <Logo tone={solid ? "dark" : "light"} />
          </Link>

          <nav className={styles.desktopNav} aria-label={a11y("primaryNav")}>
            <ul className={styles.navList}>
              {navList.slice(0, splitAt).map(renderNavItem)}
            </ul>
            <ul className={styles.navList}>
              {navList.slice(splitAt).map(renderNavItem)}
            </ul>
          </nav>

          <div className={styles.actions}>
            <Link href="#contact" className={styles.cta}>
              {common("getInTouch")}
            </Link>
            <LanguageSwitcher />
            <button
              type="button"
              className={styles.burger}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? a11y("closeMenu") : a11y("openMenu")}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span className={styles.burgerLine} />
              <span className={styles.burgerLine} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile sheet */}
      <div
        id="mobile-menu"
        className={`${styles.sheet} ${menuOpen ? styles.sheetOpen : ""}`}
        aria-hidden={!menuOpen}
        inert={!menuOpen ? true : undefined}
      >
        <div className={styles.sheetTop}>
          <Logo tone="light" />
          <button
            type="button"
            className={styles.sheetClose}
            aria-label={a11y("closeMenu")}
            onClick={() => setMenuOpen(false)}
          >
            <Close width={26} height={26} />
          </button>
        </div>

        <nav className={styles.sheetNav} aria-label={a11y("mobileNav")}>
          <ul>
            {navList.map((item, i) => {
              const sub = "items" in item && item.items ? item.items : null;
              return (
                <li key={item.label} style={{ animationDelay: `${80 + i * 45}ms` }}>
                  <Link
                    href={
                      "href" in item && item.href
                        ? item.href
                        : sub?.[0]?.href ?? "#top"
                    }
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className={styles.sheetIndex}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {item.label}
                  </Link>

                  {sub ? (
                    <ul className={styles.sheetSub}>
                      {sub.map((child) => (
                        <li key={child.label}>
                          <Link
                            href={child.href}
                            onClick={() => setMenuOpen(false)}
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.sheetFoot}>
          <LanguageSwitcher variant="sheet" />
          <Link href="#contact" className="btn" onClick={() => setMenuOpen(false)}>
            {common("getInTouch")}
          </Link>
          <div className={styles.socials}>
            <a href="#contact" aria-label={a11y("linkedin")}><LinkedIn width={18} height={18} /></a>
            <a href="#contact" aria-label={a11y("instagram")}><Instagram width={18} height={18} /></a>
            <a href="#contact" aria-label={a11y("x")}><XSocial width={16} height={16} /></a>
          </div>
        </div>
      </div>
    </>
  );
}