// Makes small WebP copies of every photo the site uses, so browsers download a few
// hundred KB instead of multi-megabyte PNGs. Runs before `next dev` and `next build`.
//
// - Finds image paths (/img/..., /videos/...poster.jpg) in /content (the CMS files) and /src.
// - Writes resized WebP files to public/_img/, named after a hash of the source file,
//   so a file never changes once published and can be cached by browsers for a year.
// - Writes src/generated/image-manifest.json, which the <Img> component reads to build srcset.
// - Unchanged images are skipped, so repeat runs take a second or two.

import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const publicDir = path.join(root, "public");
const outDir = path.join(publicDir, "_img");
const manifestFile = path.join(root, "src", "generated", "image-manifest.json");

// Widths to generate (px). Each image gets the ones smaller than itself plus its own width.
const WIDTHS = [160, 256, 384, 768, 1200, 1920];
const QUALITY = 78;
const SCAN = [
  { dir: "content", ext: [".json"] },
  { dir: "src", ext: [".ts", ".tsx"] },
];
// A quoted site path ending in a raster image extension
const IMAGE_PATH = /["'`](\/[^"'`\n]+?\.(?:png|jpe?g|webp))["'`]/gi;

function walk(dir, ext, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "generated") walk(full, ext, files);
    } else if (ext.includes(path.extname(entry.name))) files.push(full);
  }
  return files;
}

function findReferencedImages() {
  const found = new Set();
  for (const { dir, ext } of SCAN) {
    for (const file of walk(path.join(root, dir), ext)) {
      const text = fs.readFileSync(file, "utf8");
      for (const match of text.matchAll(IMAGE_PATH)) found.add(match[1]);
    }
  }
  return [...found].sort();
}

const slug = (src) =>
  path.basename(src, path.extname(src)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "img";

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(path.dirname(manifestFile), { recursive: true });

  const manifest = {};
  const keep = new Set();
  let made = 0;
  let skipped = 0;
  let before = 0;
  let after = 0;

  for (const src of findReferencedImages()) {
    const file = path.join(publicDir, decodeURI(src));
    if (!fs.existsSync(file)) {
      console.warn(`  ! missing image, skipped: ${src}`);
      continue;
    }
    const buffer = fs.readFileSync(file);
    const hash = createHash("sha1").update(buffer).digest("hex").slice(0, 10);
    const image = sharp(buffer, { limitInputPixels: false }).rotate();
    const meta = await image.metadata();
    // EXIF orientations 5-8 swap width and height
    const swap = (meta.orientation ?? 1) >= 5;
    const width = swap ? meta.height : meta.width;
    const height = swap ? meta.width : meta.height;

    const widths = [...new Set([...WIDTHS.filter((w) => w < width), Math.min(width, WIDTHS.at(-1))])];
    const variants = [];
    for (const w of widths) {
      const name = `${slug(src)}-${hash}-${w}.webp`;
      const out = path.join(outDir, name);
      keep.add(name);
      if (fs.existsSync(out)) skipped++;
      else {
        await image.clone().resize({ width: w, withoutEnlargement: true }).webp({ quality: QUALITY, effort: 5 }).toFile(out);
        made++;
      }
      variants.push({ url: `/_img/${name}`, w });
    }
    before += buffer.length;
    after += fs.statSync(path.join(outDir, path.basename(variants.at(-1).url))).size;

    // Fallback src: the 1200px copy (or the largest one if the image is smaller)
    const fallback = variants.find((v) => v.w >= 1200) ?? variants.at(-1);
    manifest[src] = {
      width,
      height,
      src: fallback.url,
      srcSet: variants.map((v) => `${v.url} ${v.w}w`).join(", "),
    };
  }

  // Remove copies of images that changed or are no longer used
  let removed = 0;
  for (const name of fs.readdirSync(outDir)) {
    if (!keep.has(name)) {
      fs.rmSync(path.join(outDir, name));
      removed++;
    }
  }

  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + "\n");
  const mb = (n) => (n / 1024 / 1024).toFixed(1);
  console.log(
    `optimize-images: ${Object.keys(manifest).length} images, ${made} new, ${skipped} cached, ${removed} removed. ` +
      `Largest copies ${mb(after)} MB vs originals ${mb(before)} MB.`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
