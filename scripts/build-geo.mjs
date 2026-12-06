/**
 * Builds the compact country dataset used by the globe.
 *
 * Input : Natural Earth 1:110m admin-0 countries (public domain), cached at
 *         scripts/data/ne_110m_countries.geojson.
 * Output: public/data/world-land.json
 *         { countries: [{ iso, polygons: [[outerRing, ...holeRings], …] }] }
 *
 * One entry per country: `polygons` mirror the source Polygon/MultiPolygon
 * nesting so the globe can triangulate filled land (a ring alone only draws an
 * outline). Rings are open — no repeated closing point — and each one is split
 * at the antimeridian so no ring wraps across the whole map.
 *
 * The source GeoJSON is only needed to regenerate the output:
 *   node scripts/build-geo.mjs
 */
import { readFile, writeFile } from "node:fs/promises";

const src = new URL("./data/ne_110m_countries.geojson", import.meta.url);
const out = new URL("../public/data/world-land.json", import.meta.url);

const round = (n) => Math.round(n * 10) / 10; // ~11 km at the equator
const raw = JSON.parse(await readFile(src, "utf8"));

/** Split a ring wherever it jumps the antimeridian, so no shape crosses the globe. */
function splitRing(ring) {
  const parts = [];
  let current = [];
  for (const [lon, lat] of ring) {
    const prev = current[current.length - 1];
    if (prev && Math.abs(lon - prev[0]) > 180) {
      if (current.length > 2) parts.push(current);
      current = [];
    }
    const point = [round(lon), round(lat)];
    if (!prev || prev[0] !== point[0] || prev[1] !== point[1]) current.push(point);
  }
  if (current.length > 2) parts.push(current);

  // Drop the repeated closing point and any duplicate tail: rings stay open.
  return parts
    .map((part) => {
      const [fx, fy] = part[0];
      const [lx, ly] = part[part.length - 1];
      return fx === lx && fy === ly ? part.slice(0, -1) : part;
    })
    .filter((part) => part.length > 2);
}

const countries = [];
for (const feature of raw.features) {
  const { type, coordinates } = feature.geometry ?? {};
  const polygons = type === "Polygon" ? [coordinates] : type === "MultiPolygon" ? coordinates : [];
  const shaped = [];
  for (const [outer, ...holes] of polygons) {
    const parts = splitRing(outer);
    if (!parts.length) continue;
    // An antimeridian split orphans its holes; those parts just drop them.
    if (parts.length === 1) shaped.push([parts[0], ...holes.flatMap(splitRing)]);
    else shaped.push(...parts.map((part) => [part]));
  }
  if (!shaped.length) continue;

  const p = feature.properties ?? {};
  const iso = [p.ISO_A3_EH, p.ADM0_A3, p.ISO_A3].find((code) => code && code !== "-99") ?? "";
  countries.push({ iso, polygons: shaped });
}

const json = JSON.stringify({ countries });
await writeFile(out, json);
console.log(`countries: ${countries.length}`);
console.log(`polygons:  ${countries.reduce((n, c) => n + c.polygons.length, 0)}`);
console.log(`points:    ${countries.reduce((n, c) => n + c.polygons.reduce((m, p) => m + p.reduce((k, r) => k + r.length, 0), 0), 0)}`);
console.log(`bytes:     ${Buffer.byteLength(json)}`);
