// Builds the site icons (the gold building mark on forest-950) and the social
// share card. Re-run after changing the logo or the hero photo:
//   node scripts/generate-brand-assets.mjs
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const SOURCE = "public/assets/el-moore-1.png"; // gold mark + white wordmark, transparent
const MARK = { left: 77, top: 30, width: 427, height: 765 }; // the mark's bounding box
const BG = "#0C1A16"; // --forest-950

const mark = await sharp(SOURCE).extract(MARK).png().toBuffer();

/** Square icon: the mark centred at `fill` of the height, optional corner radius. */
async function icon(size, { fill, radius = 0 }) {
  const h = Math.round(size * fill);
  const scaled = await sharp(mark).resize({ height: h }).png().toBuffer();
  const { width: w } = await sharp(scaled).metadata();
  const r = Math.round(size * radius);
  const bg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" fill="${BG}"/></svg>`,
  );
  return sharp(bg)
    .composite([
      {
        input: scaled,
        left: Math.round((size - w) / 2),
        top: Math.round((size - h) / 2),
      },
    ])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** .ico container holding PNG images (supported by every current browser). */
function ico(pngs) {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4); // colour planes
    header.writeUInt16LE(32, e + 6); // bits per pixel
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...pngs.map((p) => p.data)]);
}

// Browser tab: rounded tile, mark filling more of it so it reads at 16px.
writeFileSync("app/icon.png", await icon(512, { fill: 0.7, radius: 0.22 }));
const small = await Promise.all(
  [16, 32, 48].map(async (size) => ({
    size,
    data: await icon(size, { fill: 0.78, radius: 0.18 }),
  })),
);
writeFileSync("app/favicon.ico", ico(small));
// iOS home screen: full square (iOS rounds the corners itself).
writeFileSync("app/apple-icon.png", await icon(180, { fill: 0.62 }));
// Android / PWA (manifest): plain and maskable, mark kept inside the safe zone.
writeFileSync("public/icon-192.png", await icon(192, { fill: 0.62 }));
writeFileSync("public/icon-512.png", await icon(512, { fill: 0.62 }));
writeFileSync("public/icon-maskable-512.png", await icon(512, { fill: 0.5 }));

// Social share card (WhatsApp, X, LinkedIn...): hero photo, a dark floor, logo.
const OG = { width: 1200, height: 630 };
const photo = await sharp("public/assets/residence-marble.jpg")
  .resize(OG.width, OG.height, { fit: "cover", position: "centre" })
  .toBuffer();
const shade = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${OG.width}" height="${OG.height}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.35" stop-color="${BG}" stop-opacity="0"/>
      <stop offset="1" stop-color="${BG}" stop-opacity="0.92"/>
    </linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
  </svg>`,
);
const logo = await sharp(SOURCE).resize({ width: 420 }).png().toBuffer();
const { height: logoH } = await sharp(logo).metadata();
writeFileSync(
  "public/og-image.jpg",
  await sharp(photo)
    .composite([
      { input: shade },
      { input: logo, left: 64, top: OG.height - logoH - 56 },
    ])
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer(),
);
console.log("icons and share card written");
