"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { gsap } from "../motion/gsap";
import { globeCities } from "@/data/globe";

/**
 * Flat globe built from real country polygons.
 *
 * - `public/data/world-land.json` holds Natural Earth 1:110m country polygons
 *   (open, antimeridian-split rings) written by `scripts/build-geo.mjs`. Each
 *   entry keeps its Polygon/MultiPolygon nesting, so outer rings come with
 *   their holes.
 * - Land is filled geometry, never outlines: rings are triangulated in a local
 *   lon/lat plane with three's bundled earcut (`THREE.ShapeUtils`), every
 *   triangle is subdivided until its flat facet hugs the sphere, then the
 *   vertices are projected back onto its surface.
 * - All countries merge into one sage mesh (one draw call, `--sand`). Selecting
 *   a site looks up its ISO's own mesh (built on demand, cached) and GSAP eases
 *   the material from the land tone to the highlight tone (`--navy`), so the
 *   whole country fills. Nothing glows at a point.
 * - A faint graticule rides above the land; the city dot only marks the site.
 * - Hover/focus/tap arrives as `activeSlug`: the spin stops, the globe eases the
 *   country's centre towards the camera while keeping the tilt. Pinning is
 *   handled by the section; Escape clears it there.
 *
 * The scene owns everything it creates and disposes all of it on unmount, which
 * is also what makes locale switching (a route remount) safe.
 */

const LAND_URL = "/data/world-land.json";
const BODY_RADIUS = 0.997;
const LAND_RADIUS = 1.0;
const HIGHLIGHT_RADIUS = 1.0008;
const GRATICULE_RADIUS = 1.003;
const MARKER_RADIUS = 1.0045;
const BASE_TILT = -0.16;
const SPIN_SPEED = 0.055; // radians / second
const FACET_STEP = 6; // degrees between facets: keeps flat chords on the sphere
const REDUCED = "(prefers-reduced-motion: reduce)";
const D2R = Math.PI / 180;

/* Site palette (app/globals.css): ocean, land, highlighted country. */
const OCEAN = new THREE.Color(0x06203f);
const LAND = new THREE.Color(0xcbbe9e); // --sand
const ACTIVE = new THREE.Color(0x00377a); // --navy

type Ring = [number, number][];
type Country = { iso: string; polygons: Ring[][] };

function latLonToVector3(lat: number, lon: number, radius: number) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

/** Open the ring, dropping the closing point and any repeated neighbours. */
function openRing(ring: Ring) {
  const points = ring.filter(
    (p, i) => i === 0 || p[0] !== ring[i - 1][0] || p[1] !== ring[i - 1][1]
  );
  const last = points[points.length - 1];
  if (points.length > 3 && last[0] === points[0][0] && last[1] === points[0][1]) points.pop();
  return points;
}

/**
 * Filled triangles for one country, laid on a sphere of `radius`.
 *
 * Rings are triangulated in a plane around the polygon's centre — x scaled by
 * cos(lat) so earcut sees sane angles — and the plane is inverted per vertex, so
 * only the triangle pattern comes from the projection, never the shape.
 */
function countryPositions(country: Country, radius: number) {
  const out: number[] = [];

  for (const [outer, ...holes] of country.polygons) {
    const contourRing = openRing(outer);
    if (contourRing.length < 3) continue;
    const holeRings = holes.map(openRing).filter((ring) => ring.length >= 3);

    let lon0 = 0;
    let lat0 = 0;
    for (const [lon, lat] of contourRing) {
      lon0 += lon;
      lat0 += lat;
    }
    lon0 /= contourRing.length;
    lat0 /= contourRing.length;
    const kx = Math.max(0.05, Math.cos(lat0 * D2R));

    const toPlane = ([lon, lat]: [number, number]) =>
      new THREE.Vector2((lon - lon0) * kx, lat - lat0);
    const contour = contourRing.map(toPlane);
    const holeShapes = holeRings.map((ring) => ring.map(toPlane));

    // `triangulateShape` only mutates rings by dropping a repeated end point,
    // which `openRing` already removed, so its indices match this point list.
    const points = [...contour, ...holeShapes.flat()];
    const faces = THREE.ShapeUtils.triangulateShape(contour, holeShapes);

    const push = (x: number, y: number) => {
      const v = latLonToVector3(lat0 + y, lon0 + x / kx, radius);
      out.push(v.x, v.y, v.z);
    };

    const triangle = (
      a: THREE.Vector2,
      b: THREE.Vector2,
      c: THREE.Vector2,
      depth: number
    ) => {
      const longest = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a));
      if (longest > FACET_STEP && depth < 6) {
        const ab = a.clone().add(b).multiplyScalar(0.5);
        const bc = b.clone().add(c).multiplyScalar(0.5);
        const ca = c.clone().add(a).multiplyScalar(0.5);
        triangle(a, ab, ca, depth + 1);
        triangle(ab, b, bc, depth + 1);
        triangle(ca, bc, c, depth + 1);
        triangle(ab, bc, ca, depth + 1);
        return;
      }
      push(a.x, a.y);
      push(b.x, b.y);
      push(c.x, c.y);
    };

    for (const [i, j, k] of faces) triangle(points[i], points[j], points[k], 0);
  }

  return out;
}

function makeGeometry(positions: number[]) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return geometry;
}

/** Sparse lat/long graticule — structure only, never a dense mesh. */
function buildGraticule() {
  const positions: number[] = [];
  const push = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const a = latLonToVector3(lat1, lon1, GRATICULE_RADIUS);
    const b = latLonToVector3(lat2, lon2, GRATICULE_RADIUS);
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
  };

  for (let lon = -180; lon < 180; lon += 15) {
    for (let lat = -90; lat < 90; lat += 3) push(lat, lon, lat + 3, lon);
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    for (let lon = -180; lon < 180; lon += 3) push(lat, lon, lat, lon + 3);
  }

  return makeGeometry(positions);
}

/** Bounding-box centre of the largest ring: where the camera should look. */
function countryCentre(country: Country) {
  let best: { lon: number; lat: number } | null = null;
  let bestArea = -1;

  for (const [outer] of country.polygons) {
    let minLon = Infinity;
    let maxLon = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;
    for (const [lon, lat] of outer) {
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }
    const area = (maxLon - minLon) * (maxLat - minLat);
    if (area > bestArea) {
      bestArea = area;
      best = { lon: (minLon + maxLon) / 2, lat: (minLat + maxLat) / 2 };
    }
  }

  return best;
}

type Marker = {
  slug: string;
  group: THREE.Group;
  dot: THREE.Mesh;
  dotMat: THREE.MeshBasicMaterial;
};

export function useGlobeScene(activeSlug: string | null) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const activeRef = useRef<string | null>(activeSlug);
  const focusRef = useRef<(slug: string | null) => void>(() => {});

  activeRef.current = activeSlug;

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const motion = !window.matchMedia(REDUCED).matches;
    let disposed = false;
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFailed(true);
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0, 3.35);

    const pivot = new THREE.Group();
    pivot.rotation.x = BASE_TILT;
    const spin = new THREE.Group();
    pivot.add(spin);
    scene.add(pivot);

    /* ---------------- Ocean body + graticule ---------------- */
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(BODY_RADIUS, 96, 64),
      new THREE.MeshBasicMaterial({ color: OCEAN })
    );
    spin.add(body);

    const graticule = new THREE.LineSegments(
      buildGraticule(),
      new THREE.LineBasicMaterial({
        color: 0xe7e0cc,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      })
    );
    spin.add(graticule);

    /* ---------------- Filled land + highlighted country ---------------- */
    const landMat = new THREE.MeshBasicMaterial({ color: LAND, side: THREE.DoubleSide });
    const land = new THREE.Mesh(new THREE.BufferGeometry(), landMat);
    spin.add(land);

    const highlightMat = new THREE.MeshBasicMaterial({
      color: LAND.clone(),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const highlight = new THREE.Mesh(new THREE.BufferGeometry(), highlightMat);
    highlight.visible = false;
    spin.add(highlight);

    const highlightCache = new Map<string, THREE.BufferGeometry>();

    /* ---------------- Stars ---------------- */
    const starCount = 380;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const v = new THREE.Vector3()
        .randomDirection()
        .multiplyScalar(1.45 + Math.random() * 1.15);
      starPositions[i * 3] = v.x;
      starPositions[i * 3 + 1] = v.y;
      starPositions[i * 3 + 2] = v.z;
    }
    const starMat = new THREE.PointsMaterial({
      color: 0xcbbe9e,
      size: 0.011,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const stars = new THREE.Points(makeGeometry(Array.from(starPositions)), starMat);
    scene.add(stars);

    /* ---------------- Site dots ---------------- */
    // Dots read at roughly 3px on the shrunken stage; keep them from vanishing.
    const dotGeometry = new THREE.SphereGeometry(0.0075, 12, 12);
    const markers: Marker[] = globeCities.map((city) => {
      const direction = latLonToVector3(city.lat, city.lon, 1).normalize();

      const group = new THREE.Group();
      group.position.copy(direction.clone().multiplyScalar(MARKER_RADIUS));

      const dotMat = new THREE.MeshBasicMaterial({
        color: 0xd9b45c,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      });
      const dot = new THREE.Mesh(dotGeometry, dotMat);
      group.add(dot);
      spin.add(group);

      return { slug: city.slug, group, dot, dotMat };
    });

    /* ---------------- Focus behaviour ---------------- */
    let focused: string | null = null;
    let countryByIso = new Map<string, Country>();

    const highlightCountry = (country: Country | null) => {
      if (!country) {
        gsap.to(highlightMat, {
          opacity: 0,
          duration: motion ? 0.3 : 0,
          overwrite: true,
          onComplete: () => {
            if (highlightMat.opacity < 0.01) highlight.visible = false;
          },
        });
        gsap.to(highlightMat.color, {
          r: LAND.r,
          g: LAND.g,
          b: LAND.b,
          duration: motion ? 0.3 : 0,
          overwrite: true,
        });
        return;
      }

      let geometry = highlightCache.get(country.iso);
      if (!geometry) {
        geometry = makeGeometry(countryPositions(country, HIGHLIGHT_RADIUS));
        highlightCache.set(country.iso, geometry);
      }
      highlight.geometry = geometry;
      highlight.visible = true;
      // Start from the land tone so the fill darkens rather than pops.
      highlightMat.color.copy(LAND);

      gsap.to(highlightMat, {
        opacity: 1,
        duration: motion ? 0.55 : 0,
        ease: "power2.out",
        overwrite: true,
      });
      gsap.to(highlightMat.color, {
        r: ACTIVE.r,
        g: ACTIVE.g,
        b: ACTIVE.b,
        duration: motion ? 0.65 : 0,
        ease: "power2.out",
        overwrite: true,
      });
    };

    const applyFocus = (slug: string | null) => {
      if (disposed || slug === focused) return;
      focused = slug;

      markers.forEach((marker) => {
        const on = marker.slug === slug;
        gsap.to(marker.dot.scale, {
          x: on ? 1.6 : 1,
          y: on ? 1.6 : 1,
          z: on ? 1.6 : 1,
          duration: motion ? 0.45 : 0,
          ease: "back.out(2.4)",
          overwrite: true,
        });
      });

      const city = slug ? globeCities.find((c) => c.slug === slug) : undefined;
      const country = city ? countryByIso.get(city.country) : undefined;
      const centre = country ? countryCentre(country) : null;

      highlightCountry(country ?? null);

      if (centre) {
        const lonRad = THREE.MathUtils.degToRad(centre.lon);
        const current = spin.rotation.y;
        const target = -Math.PI / 2 - lonRad;
        const delta =
          THREE.MathUtils.euclideanModulo(target - current + Math.PI, Math.PI * 2) - Math.PI;

        gsap.to(spin.rotation, {
          y: current + delta,
          duration: motion ? 1.1 : 0,
          ease: "power3.inOut",
          overwrite: true,
        });
        gsap.to(pivot.rotation, {
          x:
            BASE_TILT +
            THREE.MathUtils.clamp(THREE.MathUtils.degToRad(centre.lat) * 0.5, -0.6, 0.6),
          duration: motion ? 1.1 : 0,
          ease: "power3.inOut",
          overwrite: true,
        });
      } else {
        gsap.to(pivot.rotation, {
          x: BASE_TILT,
          duration: motion ? 1.3 : 0,
          ease: "power2.out",
          overwrite: true,
        });
      }
    };

    focusRef.current = applyFocus;

    /* ---------------- Country data ---------------- */
    const controller = new AbortController();

    fetch(LAND_URL, { cache: "force-cache", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("land"))))
      .then((data: { countries: Country[] }) => {
        if (disposed) return;
        const countries = Array.isArray(data?.countries) ? data.countries : [];
        countryByIso = new Map(countries.filter((c) => c.iso).map((c) => [c.iso, c]));

        const positions: number[] = [];
        for (const country of countries) positions.push(...countryPositions(country, LAND_RADIUS));
        land.geometry.dispose();
        land.geometry = makeGeometry(positions);

        // Re-apply so a selection made before the data landed gets its fill.
        focused = null;
        applyFocus(activeRef.current);
      })
      .catch((error: unknown) => {
        if (disposed || (error as Error)?.name === "AbortError") return;
        // No land data: tell the reader instead of showing a blank orb.
        setFailed(true);
      });

    /* ---------------- Sizing + loop ---------------- */
    const resize = () => {
      // Measure the canvas, not the wrap: it is deliberately larger than the
      // panel it sits in, and the drawing buffer has to match what is drawn.
      const { width, height } = canvas.getBoundingClientRect();
      if (width < 2 || height < 2) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height, false);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const tmp = new THREE.Vector3();
    let raf = 0;
    let running = false;
    let last = 0;

    const tick = (now: number) => {
      if (!running) return;
      const delta = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;

      if (!focused && motion) spin.rotation.y += delta * SPIN_SPEED;

      markers.forEach((marker) => {
        marker.group.getWorldPosition(tmp);
        const facing = tmp.normalize().z;
        const vis = THREE.MathUtils.smoothstep(facing, -0.12, 0.34);
        marker.group.visible = vis > 0.015;
        marker.dotMat.opacity = 0.25 + 0.7 * vis;
      });

      renderer.render(scene, camera);
      raf = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || disposed) return;
      running = true;
      last = 0;
      raf = window.requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      window.cancelAnimationFrame(raf);
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    const intersection = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) start();
        else stop();
      },
      { threshold: 0.01 }
    );

    intersection.observe(wrap);
    document.addEventListener("visibilitychange", onVisibility);
    start();
    applyFocus(activeRef.current);

    /* ---------------- Teardown ---------------- */
    return () => {
      disposed = true;
      controller.abort();
      stop();
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      focusRef.current = () => {};

      markers.forEach((marker) => gsap.killTweensOf(marker.dot.scale));
      gsap.killTweensOf(spin.rotation);
      gsap.killTweensOf(pivot.rotation);
      gsap.killTweensOf(highlightMat);
      gsap.killTweensOf(highlightMat.color);

      highlightCache.forEach((geometry) => geometry.dispose());
      highlightCache.clear();

      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose();
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) material.forEach((m) => m.dispose());
        else material?.dispose();
      });

      scene.clear();
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, []);

  useEffect(() => {
    focusRef.current(activeSlug);
  }, [activeSlug]);

  return { canvasRef, wrapRef, failed };
}
