/**
 * Structural content model for the Kodiaway site.
 *
 * All human-readable copy lives in `/locales/*.json`; this file only holds the
 * parts that must not change between languages: anchors, icon names, image
 * paths, ordering and figures.
 */

export type IconName =
  | "value"
  | "payment"
  | "agronomy"
  | "path"
  | "evidence"
  | "calendar"
  | "visibility"
  | "scale";

export type NavConfig = {
  /** Single link target. Mutually exclusive with `children`. */
  href?: string;
  /** Dropdown targets, in the same order as the translated labels. */
  children?: { href: string }[];
};

export const navConfig: NavConfig[] = [
  {
    children: [
      { href: "#growers" },
      { href: "#impact" },
      { href: "#network" },
    ],
  },
  {
    children: [
      { href: "#buyers" },
      { href: "#impact" },
      { href: "#network" },
    ],
  },
  { href: "#partners" },
  { href: "#services" },
  { href: "#network" },
  { href: "#notes" },
];

/** Per-block visual configuration, aligned with `benefits.blocks` messages. */
export const benefitMeta = [
  {
    id: "growers",
    icons: ["value", "payment", "agronomy", "path"] as IconName[],
    image: "/media/growers.svg",
    tone: "forest" as const,
    reverse: false,
  },
  {
    id: "buyers",
    icons: ["evidence", "calendar", "visibility", "scale"] as IconName[],
    image: "/media/buyers.svg",
    tone: "cream" as const,
    reverse: true,
  },
];

/** Figures stay numeric so the counter can animate; labels are translated. */
export const statFigures = [
  { value: 2.1, decimals: 1, prefix: "", suffix: "M" },
  { value: 48, decimals: 0, prefix: "$", suffix: "M+" },
  { value: 1.26, decimals: 2, prefix: "", suffix: "M" },
  { value: 9, decimals: 0, prefix: "", suffix: "" },
];

/** Sourcing regions, ordered. Names and hectares live in the catalogs. */
export const regionCodes = [
  { code: "CA", since: "2023" },
  { code: "US", since: "2023" },
  { code: "MX", since: "2024" },
  { code: "BR", since: "2023" },
  { code: "AR", since: "2024" },
  { code: "KE", since: "2025" },
  { code: "IN", since: "2024" },
  { code: "TH", since: "2025" },
  { code: "AU", since: "2025" },
] as const;

export type RegionCode = (typeof regionCodes)[number]["code"];

/** Rough equirectangular placement for the abstract dot-field map. */
export const regionNodes: Record<string, { x: number; y: number }> = {
  CA: { x: 206, y: 92 },
  US: { x: 236, y: 154 },
  MX: { x: 218, y: 214 },
  BR: { x: 358, y: 344 },
  AR: { x: 324, y: 424 },
  KE: { x: 603, y: 298 },
  IN: { x: 717, y: 220 },
  TH: { x: 781, y: 242 },
  AU: { x: 872, y: 394 },
};

export const regionHub = { x: 512, y: 106 };

/** News media and anchors, aligned with `news.items` messages. */
export const newsMeta = [
  { image: "/media/news-1.svg", href: "#notes" },
  { image: "/media/news-2.svg", href: "#notes" },
  { image: "/media/news-3.svg", href: "#notes" },
];

/** Footer link groups, aligned with `footer.columns` messages. */
export const footerColumns = [
  {
    id: "growers",
    hrefs: ["#growers", "#impact", "#services", "#terms"],
  },
  {
    id: "buyers",
    hrefs: ["#buyers", "#impact", "#network", "#contact"],
  },
  {
    id: "company",
    hrefs: ["#about", "#notes", "#about", "#about"],
  },
];

export const legalHrefs = ["#terms", "#terms", "#terms", "#impact", "#terms"];

export const socialLinks = [
  { id: "linkedin", href: "#contact" },
  { id: "instagram", href: "#contact" },
  { id: "x", href: "#contact" },
  { id: "youtube", href: "#contact" },
] as const;
