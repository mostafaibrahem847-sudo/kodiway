/**
 * Field sites plotted on the globe.
 *
 * Coordinates are decimal degrees (WGS 84) and deliberately precise enough to
 * sit on the correct side of a city — the dot is rendered from them directly,
 * never positioned by hand.
 *
 * `country` is the ISO A3 code that resolves to the country's filled land mesh
 * in public/data/world-land.json (and thereby to the highlight fill); it must
 * match a Natural Earth `ISO_A3_EH` (or `ADM0_A3`) value. Display names live in
 * `locales/*.json` under `globe.cities`.
 */
export type GlobeCity = {
  slug: string;
  lat: number;
  lon: number;
  country: string;
};

export const globeCities: GlobeCity[] = [
  { slug: "rotterdam", lat: 51.9225, lon: 4.4792, country: "NLD" },
  { slug: "nairobi", lat: -1.2921, lon: 36.8219, country: "KEN" },
  { slug: "sao-paulo", lat: -23.5505, lon: -46.6333, country: "BRA" },
  { slug: "winnipeg", lat: 49.8951, lon: -97.1384, country: "CAN" },
  { slug: "hyderabad", lat: 17.385, lon: 78.4867, country: "IND" },
  { slug: "melbourne", lat: -37.8136, lon: 144.9631, country: "AUS" },
];
