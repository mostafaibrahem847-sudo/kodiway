/**
 * Generates the original vector artwork in /public/media.
 * Run with: node scripts/generate-art.mjs
 *
 * These are abstract, procedural "field" compositions — no third-party assets.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(root, "public/media");
mkdirSync(outDir, { recursive: true });

const rng = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const pick = (rand, arr) => arr[Math.floor(rand() * arr.length)];
const round = (n) => Math.round(n * 10) / 10;

const defsGrain = `
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26"/></filter>
<filter id="soft2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter>`;

const grain = (w, h, opacity = 0.18) =>
  `<rect width="${w}" height="${h}" filter="url(#grain)" opacity="${opacity}" style="mix-blend-mode:overlay"/>`;

/* ---------------------------------------------------------------- */
/* A. Aerial contour strips — hero                                    */
/* ---------------------------------------------------------------- */
function heroArt() {
  const W = 1800;
  const H = 1200;
  const rand = rng(41);
  const navies = ["#0a2e57", "#0e3a66", "#134674", "#185280", "#1e5c88"];
  const golds = ["#6f5c31", "#85703a", "#9b7e44", "#b79a58", "#7a6635", "#d9b45c"];

  let bands = "";
  for (let i = 0; i < 30; i++) {
    const base = -80 + i * 50;
    const thick = 34 + rand() * 46;
    const amp = 16 + rand() * 26;
    const freq = 0.0022 + rand() * 0.0016;
    const phase = rand() * Math.PI * 2;
    const drift = (rand() - 0.5) * 70;
    const color = rand() > 0.42 ? pick(rand, golds) : pick(rand, navies);
    const op = 0.45 + rand() * 0.5;

    const top = [];
    const bottom = [];
    for (let x = -400; x <= W + 400; x += 60) {
      const wobble =
        Math.sin(x * freq + phase) * amp +
        Math.sin(x * freq * 2.7 + phase * 1.7) * (amp * 0.35);
      const y = base + wobble + (x / W) * drift;
      top.push(`${x},${round(y)}`);
      bottom.unshift(`${x},${round(y + thick)}`);
    }
    bands += `<path d="M${top.join(" L")} L${bottom.join(" L")} Z" fill="${color}" opacity="${round(op)}"/>`;

    // fine furrow lines inside the strip
    if (rand() > 0.45) {
      const lines = 1 + Math.floor(rand() * 2);
      for (let l = 1; l <= lines; l++) {
        const off = (thick / (lines + 1)) * l;
        const pts = [];
        for (let x = -400; x <= W + 400; x += 80) {
          const wobble =
            Math.sin(x * freq + phase) * amp +
            Math.sin(x * freq * 2.7 + phase * 1.7) * (amp * 0.35);
          pts.push(`${x},${round(base + wobble + (x / W) * drift + off)}`);
        }
        bands += `<path d="M${pts.join(" L")}" fill="none" stroke="#f3efe3" stroke-opacity="${round(
          0.03 + rand() * 0.06
        )}" stroke-width="${round(0.8 + rand() * 1.4)}"/>`;
      }
    }
  }

  // a creek cutting through
  const creek =
    "M 120 980 C 420 880 560 980 800 860 S 1240 690 1500 760 S 1740 860 1860 800";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>${defsGrain}
<linearGradient id="sky" x1="0" y1="0" x2="0.6" y2="1">
<stop offset="0" stop-color="#072245"/><stop offset="0.45" stop-color="#0f3a6b"/><stop offset="1" stop-color="#061e3d"/>
</linearGradient>
<radialGradient id="sun" cx="0.72" cy="0.14" r="0.7">
<stop offset="0" stop-color="#d9b45c" stop-opacity="0.26"/><stop offset="0.55" stop-color="#d9b45c" stop-opacity="0.05"/><stop offset="1" stop-color="#d9b45c" stop-opacity="0"/>
</radialGradient>
<radialGradient id="vig" cx="0.5" cy="0.46" r="0.78">
<stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#01142b" stop-opacity="0.72"/>
</radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<g transform="rotate(-7 ${W / 2} ${H / 2}) scale(1.06) translate(-40 -20)">${bands}</g>
<path d="${creek}" fill="none" stroke="#a9c3de" stroke-opacity="0.16" stroke-width="34" filter="url(#soft2)"/>
<path d="${creek}" fill="none" stroke="#7fa0c4" stroke-opacity="0.42" stroke-width="9"/>
<path d="${creek}" fill="none" stroke="#e6eef5" stroke-opacity="0.42" stroke-width="2.2"/>
<rect width="${W}" height="${H}" fill="url(#sun)"/>
<rect width="${W}" height="${H}" fill="url(#vig)"/>
${grain(W, H, 0.2)}
</svg>`;
}

/* ---------------------------------------------------------------- */
/* B. Top-down patchwork — buyers / delta                             */
/* ---------------------------------------------------------------- */
function patchwork(seed, opts = {}) {
  const W = 1200;
  const H = 1200;
  const rand = rng(seed);
  const cells = [];
  const size = opts.cell ?? 105;
  const jitter = opts.jitter ?? 10;
  const palettes = opts.palette ?? [
    ["#123f69", "#184c78", "#1f5987", "#276694"],
    ["#7a6535", "#94803f", "#b09653", "#6b5a31"],
    ["#3a5a74", "#446a86", "#4e7a96"],
    ["#1b4f72", "#236087"],
  ];

  for (let y = -size; y < H + size; y += size) {
    for (let x = -size; x < W + size; x += size) {
      const j = () => (rand() - 0.5) * jitter * 2;
      const pts = [
        [x + j(), y + j()],
        [x + size + j(), y + j()],
        [x + size + j(), y + size + j()],
        [x + j(), y + size + j()],
      ];
      const color = pick(rand, pick(rand, palettes));
      const op = 0.55 + rand() * 0.45;
      cells.push(
        `<polygon points="${pts.map((p) => p.map(round).join(",")).join(" ")}" fill="${color}" opacity="${round(op)}"/>`
      );
      if (rand() > 0.55) {
        const cx = x + size / 2;
        const cy = y + size / 2;
        cells.push(
          `<path d="M${round(x + 14)},${round(cy)} Q${round(cx)},${round(cy - 26)} ${round(x + size - 14)},${round(cy)}" fill="none" stroke="#f3efe3" stroke-opacity="0.07" stroke-width="1.4"/>`
        );
      }
    }
  }

  // hedgerow grid over the mosaic
  let hedges = "";
  for (let x = 0; x < W; x += size) {
    hedges += `<path d="M${x} 0 L${x + 24} ${H}" stroke="#06203d" stroke-opacity="0.35" stroke-width="3"/>`;
  }
  for (let y = 0; y < H; y += size) {
    hedges += `<path d="M0 ${y} L${W} ${y + 18}" stroke="#06203d" stroke-opacity="0.28" stroke-width="2.4"/>`;
  }

  // river
  const river =
    opts.river ??
    "M -40 760 C 180 700 260 860 430 800 S 700 620 860 700 S 1090 860 1240 800";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>${defsGrain}
<linearGradient id="wash" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#ffffff" stop-opacity="0.16"/><stop offset="0.55" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#041a33" stop-opacity="0.4"/>
</linearGradient>
<radialGradient id="vig2" cx="0.5" cy="0.5" r="0.75">
<stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#01132a" stop-opacity="0.55"/>
</radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="#0b3055"/>
${cells.join("")}
${hedges}
<path d="${river}" fill="none" stroke="#a9c3de" stroke-opacity="0.35" stroke-width="26" filter="url(#soft2)"/>
<path d="${river}" fill="none" stroke="#c6d8e8" stroke-opacity="0.5" stroke-width="8"/>
<path d="${river}" fill="none" stroke="#e6eef5" stroke-opacity="0.35" stroke-width="1.8"/>
<rect width="${W}" height="${H}" fill="url(#wash)"/>
<rect width="${W}" height="${H}" fill="url(#vig2)"/>
${grain(W, H, 0.2)}
</svg>`;
}

/* ---------------------------------------------------------------- */
/* C. Soil macro — growers / soil note                                */
/* ---------------------------------------------------------------- */
function soilArt(seed, withSeedling) {
  const W = 1200;
  const H = 1200;
  const rand = rng(seed);
  const soils = ["#2a1b11", "#382516", "#472f1d", "#563b25", "#1d130c", "#63472c"];

  let crumbs = "";
  for (let i = 0; i < 620; i++) {
    const cx = rand() * W;
    const cy = rand() * H;
    const r = 2 + Math.pow(rand(), 2) * 34;
    const fill = pick(rand, soils);
    const op = 0.25 + rand() * 0.6;
    const soft = rand() > 0.86 ? ' filter="url(#soft2)"' : "";
    crumbs += `<circle cx="${round(cx)}" cy="${round(cy)}" r="${round(r)}" fill="${fill}" opacity="${round(op)}"${soft}/>`;
  }

  let cracks = "";
  for (let i = 0; i < 16; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const len = 40 + rand() * 180;
    const ang = rand() * Math.PI;
    const x2 = x + Math.cos(ang) * len;
    const y2 = y + Math.sin(ang) * len;
    cracks += `<path d="M${round(x)} ${round(y)} Q${round((x + x2) / 2 + 12)} ${round((y + y2) / 2 - 12)} ${round(x2)} ${round(y2)}" stroke="#120c07" stroke-opacity="${round(0.2 + rand() * 0.3)}" stroke-width="${round(1 + rand() * 2.4)}" fill="none"/>`;
  }

  const seedling = withSeedling
    ? `<ellipse cx="620" cy="880" rx="230" ry="240" fill="#d9b45c" opacity="0.07" filter="url(#soft)"/>
<path d="M 618 1190 C 604 1030 640 930 606 806" stroke="#8a7440" stroke-width="9" stroke-linecap="round" fill="none"/>
<path d="M 608 880 C 536 866 494 796 512 738 C 584 752 622 812 608 880 Z" fill="#b08a3e"/>
<path d="M 610 846 C 664 836 714 776 706 720 C 638 730 604 786 610 846 Z" fill="#c9a45c"/>
<path d="M 606 860 C 570 838 548 800 552 766" stroke="#e7d3a6" stroke-opacity="0.5" stroke-width="2" fill="none"/>
<path d="M 612 838 C 648 820 672 786 674 754" stroke="#e7d3a6" stroke-opacity="0.45" stroke-width="2" fill="none"/>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>${defsGrain}
<radialGradient id="soilbase" cx="0.42" cy="0.35" r="0.85">
<stop offset="0" stop-color="#4a3620"/><stop offset="0.6" stop-color="#2a1d12"/><stop offset="1" stop-color="#140e07"/>
</radialGradient>
<radialGradient id="rim" cx="0.76" cy="0.14" r="0.6">
<stop offset="0" stop-color="#e0c48c" stop-opacity="0.3"/><stop offset="0.5" stop-color="#e0c48c" stop-opacity="0.06"/><stop offset="1" stop-color="#e0c48c" stop-opacity="0"/>
</radialGradient>
<radialGradient id="vig3" cx="0.5" cy="0.5" r="0.72">
<stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0a0603" stop-opacity="0.7"/>
</radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#soilbase)"/>
${crumbs}
${cracks}
<rect width="${W}" height="${H}" fill="url(#rim)"/>
${seedling}
<rect width="${W}" height="${H}" fill="url(#vig3)"/>
${grain(W, H, 0.24)}
</svg>`;
}

/* ---------------------------------------------------------------- */
/* D. Dusk grass — testimonial backdrop                               */
/* ---------------------------------------------------------------- */
function duskArt(seed) {
  const W = 1600;
  const H = 1000;
  const rand = rng(seed);

  let blades = "";
  for (let i = 0; i < 240; i++) {
    const x = rand() * W;
    const h = 110 + rand() * 300;
    const lean = (rand() - 0.5) * 170;
    const baseY = H + 10;
    const topY = baseY - h;
    const tone = pick(rand, ["#6b5a33", "#7e6a3a", "#947c42", "#a98f4c", "#bfa35c"]);
    const width = 1.6 + rand() * 5;
    blades += `<path d="M${round(x)} ${baseY} Q${round(x + lean * 0.4)} ${round(
      topY + h * 0.45
    )} ${round(x + lean)} ${round(topY)}" stroke="${tone}" stroke-opacity="${round(
      0.35 + rand() * 0.55
    )}" stroke-width="${round(width)}" fill="none" stroke-linecap="round"/>`;
  }

  let bokeh = "";
  for (let i = 0; i < 22; i++) {
    const cx = rand() * W;
    const cy = rand() * H * 0.75;
    const r = 8 + rand() * 46;
    bokeh += `<circle cx="${round(cx)}" cy="${round(cy)}" r="${round(r)}" fill="#d9b45c" opacity="${round(
      0.03 + rand() * 0.09
    )}" filter="url(#soft2)"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>${defsGrain}
<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#04152e"/><stop offset="0.5" stop-color="#0b2f55"/><stop offset="1" stop-color="#061a34"/>
</linearGradient>
<radialGradient id="glow" cx="0.5" cy="0.62" r="0.55">
<stop offset="0" stop-color="#d9c79a" stop-opacity="0.2"/><stop offset="0.55" stop-color="#d9c79a" stop-opacity="0.04"/><stop offset="1" stop-color="#d9c79a" stop-opacity="0"/>
</radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#dusk)"/>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
${bokeh}
<g filter="url(#soft2)" opacity="0.85">${blades}</g>
${blades}
${grain(W, H, 0.22)}
</svg>`;
}

/* ---------------------------------------------------------------- */
/* E. Perspective rows — method note                                  */
/* ---------------------------------------------------------------- */
function rowsArt(seed) {
  const W = 1200;
  const H = 800;
  const rand = rng(seed);
  const horizon = 380;
  const vpX = 620;

  const bands = ["#1b4a73", "#235a84", "#2c6a92", "#3a7a9e", "#8a7440", "#a98f4c", "#c2a662"];
  let field = "";
  const cols = 18;
  for (let i = 0; i < cols; i++) {
    const xTop = vpX + (i - cols / 2) * 6;
    const xBottomA = -300 + (i * (W + 600)) / cols;
    const xBottomB = -300 + ((i + 1) * (W + 600)) / cols;
    const color = bands[i % bands.length];
    field += `<polygon points="${round(xTop)},${horizon} ${round(xBottomA)},${H} ${round(
      xBottomB
    )},${H}" fill="${color}" opacity="${round(0.62 + rand() * 0.38)}"/>`;
  }

  let furrows = "";
  for (let i = 0; i < 30; i++) {
    const xBottom = -300 + (i * (W + 600)) / 30;
    furrows += `<path d="M${vpX} ${horizon} L${round(xBottom)} ${H}" stroke="#f3efe3" stroke-opacity="0.06" stroke-width="1.2"/>`;
  }

  const stakes = [400, 620, 840]
    .map(
      (x, i) => `<g>
<path d="M${x} ${horizon + 60 + i * 22} L${x} ${horizon - 30 + i * 8}" stroke="#f3efe3" stroke-opacity="0.8" stroke-width="3"/>
<circle cx="${x}" cy="${horizon - 32 + i * 8}" r="4" fill="#d9b45c"/>
</g>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>${defsGrain}
<linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#f3efe3"/><stop offset="0.6" stop-color="#e4decb"/><stop offset="1" stop-color="#cfc7b0"/>
</linearGradient>
<linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#123a63"/><stop offset="1" stop-color="#0a2340"/>
</linearGradient>
<radialGradient id="haze" cx="0.52" cy="0.46" r="0.6">
<stop offset="0" stop-color="#ffffff" stop-opacity="0.35"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
</radialGradient>
</defs>
<rect width="${W}" height="${horizon}" fill="url(#sky2)"/>
<rect y="${horizon}" width="${W}" height="${H - horizon}" fill="url(#ground)"/>
${field}
${furrows}
<rect y="${horizon - 40}" width="${W}" height="120" fill="url(#haze)" opacity="0.55"/>
${stakes}
${grain(W, H, 0.16)}
</svg>`;
}

const files = {
  "hero.svg": heroArt(),
  "growers.svg": soilArt(7, true),
  "buyers.svg": patchwork(19, { cell: 112 }),
  "field-night.svg": duskArt(33),
  "news-1.svg": soilArt(91, false),
  "news-2.svg": rowsArt(12),
  "news-3.svg": patchwork(57, {
    cell: 88,
    jitter: 16,
    river:
      "M -40 220 C 240 300 300 120 520 190 S 820 420 980 330 S 1180 150 1260 230",
  }),
};

for (const [name, svg] of Object.entries(files)) {
  writeFileSync(resolve(outDir, name), svg.trim(), "utf8");
  console.log("wrote", name, `${(svg.length / 1024).toFixed(1)}kb`);
}
