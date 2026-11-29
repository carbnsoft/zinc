// Draws the three pictures the homepage prints in dots (src/lib/stipple.ts reads them from public/hero): steel
// lowered into a kettle of molten zinc, zinc's cell in the periodic table, and a stack of zinc ingots. The engine
// places dots by how dark the paint is, so these are tone studies on white, not finished drawings.
//
//   node scripts/build-hero.mjs

import sharp from "sharp";
import { fileURLToPath } from "node:url";

const out = (name) => fileURLToPath(new URL(`../public/hero/${name}.webp`, import.meta.url));
const SIZE = 800;

// Tones, light to dark. They carry a little blue so a pale wash still prints.
const T = ["#e6ebf5", "#c8d1e4", "#a3b0cc", "#7b8aad", "#56658a", "#3a4768", "#252f4b"];

// Spangle, the crystal pattern of a hot-dip coat: grains, each shaded along its own facet. Returned as an SVG image.
async function spangle(w, h, grains, seed, [lo, hi]) {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pts = Array.from({ length: grains }, () => ({ x: rnd() * w, y: rnd() * h, base: lo + rnd() * (hi - lo), a: rnd() * Math.PI * 2 }));
  const px = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let best = Infinity, second = Infinity, p = pts[0];
      for (const q of pts) {
        const d = (x - q.x) ** 2 + (y - q.y) ** 2;
        if (d < best) { second = best; best = d; p = q; }
        else if (d < second) second = d;
      }
      const facet = (((x - p.x) * Math.cos(p.a) + (y - p.y) * Math.sin(p.a)) / w) * 150;
      const edge = Math.sqrt(second) - Math.sqrt(best) < 2.2 ? -34 : 0;
      const v = Math.max(0, Math.min(255, p.base + facet + edge));
      const o = (y * w + x) * 3;
      px[o] = v - 8;
      px[o + 1] = v - 3;
      px[o + 2] = Math.min(255, v + 10);
    }
  }
  const png = await sharp(px, { raw: { width: w, height: h, channels: 3 } }).png().toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

const page = (body) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}">
<rect width="${SIZE}" height="${SIZE}" fill="#fff"/>${body}</svg>`;

const poly = (pts, fill, extra = "") => `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="${fill}" ${extra}/>`;

// Hot-dip galvanizing: a steel beam on a crane hook, going into the kettle at an angle so the zinc runs off it.
function dip() {
  const drop = (x, y, r) => `<path d="M${x} ${y - r * 2.4} C${x + r * 1.5} ${y - r * 0.4} ${x + r} ${y + r} ${x} ${y + r} C${x - r} ${y + r} ${x - r * 1.5} ${y - r * 0.4} ${x} ${y - r * 2.4}Z" fill="${T[6]}"/>`;
  // The beam, drawn lying level and then tipped: dx, dy is how far its far side sits behind its near one
  const dx = 26, dy = -17, E = 205;
  return page(`
  <defs>
    <linearGradient id="front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T[1]}"/><stop offset="1" stop-color="${T[3]}"/></linearGradient>
    <linearGradient id="melt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T[2]}"/><stop offset="0.5" stop-color="${T[1]}"/><stop offset="1" stop-color="${T[3]}"/></linearGradient>
    <linearGradient id="web" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T[5]}"/><stop offset="0.35" stop-color="${T[2]}"/><stop offset="1" stop-color="${T[3]}"/></linearGradient>
    <clipPath id="above"><rect x="0" y="0" width="${SIZE}" height="474"/></clipPath>
  </defs>
  <!-- the crane's block and hook -->
  <rect x="380" y="160" width="40" height="44" fill="${T[5]}"/>
  <rect x="393" y="128" width="14" height="34" fill="${T[4]}"/>
  <path d="M400 204 V236 A24 24 0 1 1 376 260" fill="none" stroke="${T[6]}" stroke-width="13" stroke-linecap="round"/>
  <!-- chains -->
  <g fill="none" stroke="${T[6]}" stroke-width="8" stroke-linecap="round" stroke-dasharray="11 7">
    <path d="M398 282 L362 392"/>
    <path d="M402 282 L548 326"/>
  </g>
  <!-- the kettle: its far rim, then the molten zinc -->
  ${poly([[140, 494], [640, 494], [704, 450], [204, 450]], T[6])}
  ${poly([[168, 486], [628, 486], [676, 458], [216, 458]], "url(#melt)")}
  <!-- the beam, cut off where it goes under -->
  <g clip-path="url(#above)">
    <g transform="translate(396 420) rotate(-20.5)">
      ${poly([[-E, -38], [E, -38], [E + dx, -38 + dy], [-E + dx, -38 + dy]], T[1], `stroke="${T[4]}" stroke-width="2"`)}
      <rect x="${-E}" y="-23" width="${E * 2}" height="46" fill="url(#web)"/>
      <rect x="${-E}" y="-38" width="${E * 2}" height="15" fill="${T[6]}"/>
      <rect x="${-E}" y="23" width="${E * 2}" height="15" fill="${T[6]}"/>
      ${poly([[E, -38], [E + dx, -38 + dy], [E + dx, -23 + dy], [E, -23]], T[4])}
      ${poly([[E, 23], [E + dx, 23 + dy], [E + dx, 38 + dy], [E, 38]], T[4])}
      ${poly([[E + dx / 2 - 4, -23 + dy / 2], [E + dx / 2 + 4, -23 + dy / 2 - 3], [E + dx / 2 + 4, 23 + dy / 2 + 3], [E + dx / 2 - 4, 23 + dy / 2 + 6]], T[5])}
    </g>
  </g>
  <!-- rings where it enters, and zinc running off the dry end -->
  <g fill="none" stroke="${T[6]}" stroke-width="3.5">
    <ellipse cx="318" cy="474" rx="112" ry="7"/>
    <ellipse cx="340" cy="474" rx="170" ry="11" stroke="${T[4]}" stroke-width="3"/>
  </g>
  ${drop(470, 462, 5)}${drop(512, 444, 5.5)}${drop(514, 470, 4)}${drop(560, 428, 5)}${drop(600, 414, 4.5)}${drop(598, 452, 3.5)}
  <!-- the kettle's near wall and its side -->
  ${poly([[140, 494], [640, 494], [640, 612], [140, 612]], "url(#front)")}
  ${poly([[640, 494], [704, 450], [704, 568], [640, 612]], T[5])}
  <rect x="140" y="494" width="500" height="14" fill="${T[6]}"/>
  <rect x="140" y="600" width="500" height="12" fill="${T[5]}"/>
  <g stroke="${T[5]}" stroke-width="6"><path d="M143 500V612"/><path d="M267 500V612"/><path d="M390 500V612"/><path d="M513 500V612"/><path d="M637 500V612"/></g>`);
}

// Zinc's cell in the periodic table, cut from a spangled plate.
async function cell() {
  const plate = await spangle(290, 290, 26, 30, [196, 240]);
  return page(`
  ${poly([[545, 235], [575, 259], [575, 549], [545, 525]], T[6])}
  ${poly([[255, 525], [545, 525], [575, 549], [285, 549]], T[5])}
  <image x="255" y="235" width="290" height="290" xlink:href="${plate}" href="${plate}"/>
  <rect x="260" y="240" width="280" height="280" fill="none" stroke="${T[6]}" stroke-width="10"/>
  <g fill="${T[6]}" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-weight="700">
    <text x="280" y="296" font-size="46">30</text>
    <text x="400" y="424" font-size="158" text-anchor="middle" letter-spacing="-4">Zn</text>
    <text x="400" y="492" font-size="44" text-anchor="middle">Zinc</text>
  </g>`);
}

// Ingots, as zinc arrives at the galvanizer: three slabs stacked end-on, the top one stamped.
async function ingots() {
  const B = 176, inset = 27, H = 84, L = 250, gap = 8;
  const ox = 152, oy = 560;
  const p = (x, y, z) => [+(ox + x + 0.56 * z).toFixed(1), +(oy - y - 0.36 * z).toFixed(1)];
  const faces = await Promise.all([11, 23, 37].map((seed) => spangle(B, H, 9, seed, [158, 218])));
  let clips = "";
  const bar = (x0, y0, n) => {
    const end = [p(x0, y0, 0), p(x0 + B, y0, 0), p(x0 + B - inset, y0 + H, 0), p(x0 + inset, y0 + H, 0)];
    const top = [end[3], end[2], p(x0 + B - inset, y0 + H, L), p(x0 + inset, y0 + H, L)];
    const side = [end[1], p(x0 + B, y0, L), p(x0 + B - inset, y0 + H, L), end[2]];
    clips += `<clipPath id="f${n}"><polygon points="${end.map((q) => q.join(",")).join(" ")}"/></clipPath>`;
    return `${poly(top, T[0], `stroke="${T[3]}" stroke-width="2.5"`)}${poly(side, T[5])}
    <image x="${end[0][0]}" y="${end[3][1]}" width="${B}" height="${H}" preserveAspectRatio="none" xlink:href="${faces[n]}" href="${faces[n]}" clip-path="url(#f${n})"/>
    ${poly(end, "none", `stroke="${T[6]}" stroke-width="5" stroke-linejoin="round"`)}`;
  };
  const body = bar(0, 0, 0) + bar(B + gap, 0, 1) + bar((B + gap) / 2, H, 2);
  const [sx, sy] = p((B + gap) / 2 + B / 2, H + H / 2, 0);
  return page(`<defs>${clips}</defs>${body}
  <text x="${sx}" y="${sy + 20}" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-weight="700" font-size="58" text-anchor="middle" fill="${T[6]}">Zn</text>`);
}

const pictures = { dip: dip(), cell: await cell(), ingots: await ingots() };
for (const [name, svg] of Object.entries(pictures)) {
  await sharp(Buffer.from(svg)).webp({ quality: 88 }).toFile(out(name));
  console.log(`public/hero/${name}.webp`);
}
