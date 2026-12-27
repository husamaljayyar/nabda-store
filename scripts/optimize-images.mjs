// AR: يحوّل صور الموقع (23 صورة) إلى WebP محلي جاهز في public/images/. يعمل على جهازك مرة واحدة، لا أثناء تشغيل الموقع.
//     الترتيب لكل صورة: (1) إن وجدت نسخة أصلية في scripts/originals/ استعملها، وإلا نزّلها من Pexels بعرض 2400
//     (2) صحّح اتجاه الصورة (EXIF) (3) صغّرها فقط ولا تكبّرها أبداً (4) للمنتجات اقتصّها إلى 3:4 حول موضوع الصورة
//     (5) احفظها WebP بأعلى جودة تدخل في الحجم المسموح (يبدأ من 84 وينزل بخطوات حتى 68 كحد أدنى).
// EN: Turns the site's 23 photos into local WebP files in public/images/. Run once on your machine, never while the site runs.
//     Per image: (1) use a file from scripts/originals/ if present, else download from Pexels at width 2400
//     (2) fix orientation (EXIF) (3) only shrink, never enlarge (4) crop products to 4:5 at 1200 × 1500 without upscaling
//     (5) save as WebP at the highest quality that fits the size budget (starts at 84, steps down to a floor of 68).
//
// Usage:  node scripts/optimize-images.mjs          (skips files that already exist, so it is safe to re-run)
//         node scripts/optimize-images.mjs --force  (rebuild everything)
import sharp from "sharp";
import { mkdir, readdir, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(root, "public/images");
const ORIGINALS_DIR = path.join(root, "scripts/originals");
const FORCE = process.argv.includes("--force");

// AR: ثلاثة أنواع. الأبعاد من IMAGE_LINKS.md والواجهة تقصّ الصور بـ object-cover حسب كل قسم، فنعالج صور المنتجات فقط بنسبة 4:5.
// EN: Three kinds. Sizes come from IMAGE_LINKS.md; the UI crops with object-cover per section, so product photos use a precise 4:5 catalogue crop.
const KINDS = {
  product: { width: 1200, height: 1500, budgetKB: 220 }, // 4:5 portrait at the catalogue target size
  wide: { width: 1600, budgetKB: 250 },
  medium: { width: 1200, budgetKB: 250 },
};

// AR: المصدر الوحيد لقائمة الصور: [اسم الملف الناتج، رقم صورة Pexels، النوع].
// EN: The single list of images: [output file, Pexels photo id, kind].
const MANIFEST = [
  ["products/oud-sunset", 28100291, "product"],
  ["products/amber-cedar", 4735929, "product"],
  ["products/white-musk", 7796498, "product"],
  ["products/night-jasmine", 7670683, "product"],
  ["products/cedar-studio", 31797988, "product"],
  ["products/citrus-veil", 7364095, "product"],
  ["products/monolith-38", 5058216, "product"],
  ["products/solstice-field", 6349111, "product"],
  ["products/horizon-auto", 12835319, "product"],
  ["products/classic-dial", 14525782, "product"],
  ["products/tide-chronograph", 190819, "product"],
  ["products/heritage-automatic", 12835320, "product"],
  ["hero-fragrances", 33711975, "wide"],
  ["hero-gifts", 5485173, "wide"],
  ["hero-fragrances-tile", 7796312, "wide"],
  ["hero-gifts-tile", 31496295, "wide"],
  ["gift-banner", 4925718, "wide"],
  ["cat-watches", 1697219, "wide"],
  ["cat-perfume-families", 12402368, "wide"],
  ["cat-watch-movement", 5895647, "wide"],
  ["atelier", 8327874, "medium"],
  ["journal-watch", 11818546, "medium"],
  ["journal-fragrance", 30970926, "medium"],
];

const exists = (p) => access(p).then(() => true, () => false);

// AR: يبحث عن نسخة أصلية بنفس اسم الملف (jpg/png/...) داخل scripts/originals/. EN: Looks for an original with the same file name.
async function findOriginal(name) {
  const base = path.basename(name);
  const files = (await exists(ORIGINALS_DIR)) ? await readdir(ORIGINALS_DIR) : [];
  const hit = files.find((f) => path.parse(f).name === base && /\.(jpe?g|png|webp|avif|tiff?)$/i.test(f));
  return hit ? path.join(ORIGINALS_DIR, hit) : null;
}

// AR: ينزّل الصورة بعرض 2400 (أكبر من أي هدف فلا نبدأ من نسخة صغيرة) مع محاولتين إضافيتين عند الفشل.
// EN: Downloads at width 2400 (bigger than any target so we never start from a small copy), with two retries.
async function download(id) {
  const url = `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=3000`;
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 nabda-image-script" }, signal: AbortSignal.timeout(60_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (!(res.headers.get("content-type") ?? "").startsWith("image/")) throw new Error("not an image");
      return Buffer.from(await res.arrayBuffer());
    } catch (e) {
      lastError = e;
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
  throw new Error(`download failed (${lastError?.cause?.code ?? lastError?.message})`);
}

// AR: التصغير والقص ثم الترميز. withoutEnlargement = لا تكبّر صورة أصغر من الهدف (التكبير هو ما يبهت الجودة فعلاً).
//     position attention = عند القص تحتفظ sharp بالجزء الأكثر تفصيلاً وتبايناً (غالباً موضوع الصورة).
// EN: Resize/crop then encode. withoutEnlargement = never upscale a smaller image (upscaling is what really hurts quality).
//     position attention = when cropping, sharp keeps the most detailed/contrasty area (usually the subject).
async function build(input, spec) {
  const base = sharp(input, { limitInputPixels: 50_000_000 }).rotate();
  const metadata = await base.metadata();
  if (spec.height && (!metadata.width || !metadata.height || metadata.width < spec.width || metadata.height < spec.height)) {
    throw new Error(`source is ${metadata.width}x${metadata.height}; product photography must be at least ${spec.width}x${spec.height}`);
  }
  const resized = spec.height
    ? base
      .flatten({ background: "#e9e1d5" })
      .modulate({ brightness: 1.025, saturation: 0.96 })
      .resize({ width: spec.width, height: spec.height, fit: "cover", position: sharp.strategy.attention, withoutEnlargement: true })
    : base.resize({ width: spec.width, withoutEnlargement: true });
  let best;
  for (const quality of [84, 80, 76, 72, 68]) {
    const { data, info } = await resized.clone().webp({ quality, effort: 5, smartSubsample: true }).toBuffer({ resolveWithObject: true });
    best = { data, info, quality };
    if (data.length <= spec.budgetKB * 1024) break;
  }
  return best;
}

const rows = [];
const failures = [];
await mkdir(path.join(OUT_DIR, "products"), { recursive: true });

for (const [name, id, kind] of MANIFEST) {
  const spec = KINDS[kind];
  const outPath = path.join(OUT_DIR, `${name}.webp`);
  try {
    if (!FORCE && (await exists(outPath))) { rows.push([name, "skipped (exists)", "", "", ""]); continue; }
    const original = await findOriginal(name);
    const input = original ?? (await download(id));
    const { data, info, quality } = await build(input, spec);
    await writeFile(outPath, data);
    const kb = Math.round(data.length / 1024);
    const flag = kb > spec.budgetKB ? `OVER ${spec.budgetKB}KB` : "ok";
    rows.push([name, original ? "local original" : "downloaded", `${info.width}x${info.height}`, `${kb} KB (q${quality})`, flag]);
  } catch (e) {
    failures.push(name);
    rows.push([name, "FAILED", "", "", String(e.message ?? e).slice(0, 60)]);
  }
}

const pad = (s, n) => String(s).padEnd(n);
console.log(`\n${pad("file", 30)}${pad("source", 18)}${pad("size", 11)}${pad("weight", 16)}status`);
for (const r of rows) console.log(pad(r[0], 30) + pad(r[1], 18) + pad(r[2], 11) + pad(r[3], 16) + r[4]);

if (failures.length) {
  console.log(`\n${failures.length} image(s) failed. For each one: open its page on pexels.com, download the image,`);
  console.log(`save it as scripts/originals/<file name>.jpg (for example scripts/originals/${path.basename(failures[0])}.jpg), then run this command again.`);
  process.exitCode = 1;
} else {
  console.log(`\nAll ${MANIFEST.length} images are ready in public/images/.`);
}
