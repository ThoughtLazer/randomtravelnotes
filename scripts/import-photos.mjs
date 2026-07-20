// Photo import pipeline for Random Travel Notes (processing stage).
//
// Reads photos organized as <SOURCE>/Country/City/Label.jpg, extracts EXIF
// (date, GPS, camera) into a local manifest, and produces web-optimized JPEGs
// with ALL metadata stripped (GPS included) and orientation baked in, written
// to .photo-staging/.
//
// Recommended usage on this machine (the az CLI is broken; upload runs via the
// Az.Storage PowerShell module in scripts/upload-photos.ps1):
//   node scripts/import-photos.mjs \
//     --source "C:/Users/SherifAlghali/OneDrive/Documents/Personal Projects/Photo Imports" \
//     --account randomtravelstaticsite --no-upload
//   Connect-AzAccount -DeviceCode
//   pwsh scripts/upload-photos.ps1
//
// The --account flag only controls the URLs written into the manifest when
// --no-upload is set. The built-in az-CLI upload below is kept as a fallback
// for environments where `az` works; see scripts/README.md.
//
// Env alternative: PHOTO_SOURCE, AZURE_STORAGE_ACCOUNT, AZURE_CONTAINER.

import { readdirSync, statSync, mkdirSync, writeFileSync } from "fs";
import { join, dirname, extname, basename, relative } from "path";
import { execFileSync } from "child_process";
import sharp from "sharp";
import exifr from "exifr";

// ---- args ----
const args = process.argv.slice(2);
function arg(name, fallback) {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const SOURCE = arg("source", process.env.PHOTO_SOURCE);
const ACCOUNT = arg("account", process.env.AZURE_STORAGE_ACCOUNT);
const CONTAINER = arg("container", process.env.AZURE_CONTAINER || "photos");
const NO_UPLOAD = args.includes("--no-upload");

if (!SOURCE) {
  console.error("Missing --source (or PHOTO_SOURCE). See scripts/README.md.");
  process.exit(1);
}

const MAX_EDGE = 2000; // longest-edge cap in px
const QUALITY = 82;
const STAGING = join(process.cwd(), ".photo-staging");

function slugify(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // strip combining diacritics (é -> e)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function walk(dir) {
  let out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out = out.concat(walk(p));
    else out.push(p);
  }
  return out;
}

const images = walk(SOURCE).filter((f) => /\.(jpe?g)$/i.test(f));
if (!images.length) {
  console.error(`No JPEG images found under ${SOURCE}`);
  process.exit(1);
}

console.log(`Found ${images.length} image(s). Processing to ${STAGING} ...`);
const manifest = [];

for (const file of images) {
  const rel = relative(SOURCE, file);
  const parts = rel.split(/[\\/]/);
  const country = parts[0] || "";
  const city = parts.length > 2 ? parts[1] : "";
  const label = basename(file, extname(file));

  const blobPath = [slugify(country), city ? slugify(city) : null, `${slugify(label)}.jpg`]
    .filter(Boolean)
    .join("/");
  const outPath = join(STAGING, blobPath);
  mkdirSync(dirname(outPath), { recursive: true });

  // EXIF (read before stripping) — kept only in the local manifest.
  let date = null,
    gps = null,
    camera = null;
  try {
    const x = await exifr.parse(file, { gps: true, tiff: true, exif: true });
    date = x?.DateTimeOriginal || x?.CreateDate || null;
    if (x && x.latitude != null) gps = { lat: x.latitude, lon: x.longitude };
    camera = [x?.Make, x?.Model].filter(Boolean).join(" ") || null;
  } catch {
    /* no EXIF; continue */
  }

  // Process: auto-orient (bakes rotation), cap size, re-encode, drop ALL metadata.
  await sharp(file)
    .rotate()
    .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: QUALITY, progressive: true, mozjpeg: true })
    .toFile(outPath);

  const blobUrl = ACCOUNT
    ? `https://${ACCOUNT}.blob.core.windows.net/${CONTAINER}/${blobPath}`
    : `<account>/${CONTAINER}/${blobPath}`;

  manifest.push({
    country,
    city,
    label,
    blobPath,
    blobUrl,
    date: date ? new Date(date).toISOString() : null,
    camera,
    gps, // local reference only — never published
  });
  console.log(`  ✓ ${blobPath}  (${date ? new Date(date).toISOString().slice(0, 10) : "no date"})`);
}

const manifestPath = join(process.cwd(), "photo-manifest.json");
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
console.log(`\nManifest written to ${manifestPath} (${manifest.length} entries).`);

// ---- upload ----
if (NO_UPLOAD) {
  console.log("--no-upload set: skipping Azure upload.");
  process.exit(0);
}
if (!ACCOUNT) {
  console.log("No --account provided: skipping upload. Re-run with --account to upload.");
  process.exit(0);
}

console.log(`\nUploading ${manifest.length} image(s) to ${ACCOUNT}/${CONTAINER} ...`);
for (const entry of manifest) {
  const localFile = join(STAGING, entry.blobPath);
  try {
    execFileSync(
      "az",
      [
        "storage", "blob", "upload",
        "--account-name", ACCOUNT,
        "--auth-mode", "login",
        "--container-name", CONTAINER,
        "--name", entry.blobPath,
        "--file", localFile,
        "--content-type", "image/jpeg",
        "--overwrite", "true",
        "--only-show-errors",
      ],
      { stdio: ["ignore", "ignore", "inherit"], shell: true }
    );
    console.log(`  ↑ ${entry.blobUrl}`);
  } catch (e) {
    console.error(`  ✗ failed: ${entry.blobPath} (${e.message})`);
  }
}
console.log("\nDone.");
