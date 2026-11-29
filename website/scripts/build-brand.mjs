// Renders the site's favicons, a z drawn in the manner of the Carbon Software
// fold, and the legacy Zinc spangle texture for older benchmark dashboards.
// Output is deterministic, so re-running the script changes nothing.
//
//   node scripts/build-brand.mjs

import sharp from "sharp";
import { fileURLToPath } from "node:url";

const out = (name) => fileURLToPath(new URL(`../public/${name}`, import.meta.url));

// Voronoi grains, each shaded along its own facet angle, like hot-dip zinc spangle.
function spangle(size, grains = 9, seed = 30) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const pts = Array.from({ length: grains }, () => ({
    x: rnd() * size,
    y: rnd() * size,
    base: 168 + rnd() * 62,
    a: rnd() * Math.PI * 2,
  }));
  const px = Buffer.alloc(size * size * 3);
  const edgeWidth = size / 38;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let best = Infinity, second = Infinity, p = pts[0];
      for (const q of pts) {
        const d = (x - q.x) ** 2 + (y - q.y) ** 2;
        if (d < best) { second = best; best = d; p = q; }
        else if (d < second) second = d;
      }
      const facet = (((x - p.x) * Math.cos(p.a) + (y - p.y) * Math.sin(p.a)) / size) * 70;
      const edge = Math.sqrt(second) - Math.sqrt(best) < edgeWidth ? -18 : 0;
      const grain = (rnd() - 0.5) * 6;
      const sheen = (1 - (x + y) / (2 * size)) * 22;
      const v = Math.max(0, Math.min(255, p.base + facet + edge + grain + sheen));
      const o = (y * size + x) * 3;
      px[o] = Math.max(0, v - 6);
      px[o + 1] = Math.max(0, v - 2);
      px[o + 2] = Math.min(255, v + 4);
    }
  }
  return sharp(px, { raw: { width: size, height: size, channels: 3 } });
}

// The Zinc mark (src/assets/brand, and the same paths in src/components/ZMark.astro): a z in the manner of the
// Carbon Software fold, one strip with a single rounded corner that folds under into a lighter lower bar. White on
// the site's cobalt. The browser tab's icon has rounded corners; the touch icon is a full square, because the system
// rounds it.
const FOLD_Z = ["M18 16H62C74.2 16 84 25.8 84 38L41 84H18V77L60 35H18Z", "M41 84L60 65H84V84Z"];
function tile(size, radius) {
  const scale = radius ? 0.78 : 0.72;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="${100 * radius}" fill="#1b46c6"/>
  <g transform="translate(50 50) scale(${scale}) translate(-51 -50)" fill="#ffffff">
    <path d="${FOLD_Z[0]}"/><path d="${FOLD_Z[1]}" fill-opacity="0.4"/>
  </g>
</svg>`);
}

await spangle(256).png().toFile(out("zn-spangle.png"));

for (const [name, size, radius] of [["favicon.png", 64, 0.22], ["apple-touch-icon.png", 180, 0]]) {
  await sharp(tile(size, radius)).png().toFile(out(name));
}

console.log("brand assets written to public/");
