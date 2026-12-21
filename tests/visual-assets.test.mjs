import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { images } from "../data/images.js";

const ROOT = new URL("../", import.meta.url);

// AR: يضمن أن الصور الخارجية محصورة في مضيف Pexels المسموح به.
// EN: Keep remote photography restricted to the Pexels host already allowlisted by Next.js.
test("refreshed visual assets use the allowlisted Pexels host", () => {
  const refreshed = [
    images.products["citrus-veil"],
    images.products["heritage-automatic"],
    images.sections.giftBanner,
    images.sections.journalFragrance,
  ];

  for (const asset of refreshed) {
    assert.equal(new URL(asset).hostname, "images.pexels.com");
  }
});

// AR: لا نسمح بتغيير عقارب الساعة المتحركة في Hero بالخطأ أثناء تحسين الصور.
// EN: Guard the animated Hero watch so future image/design passes do not remove its moving hands.
test("Hero keeps the animated watch SVG and its reduced-motion fallback", async () => {
  const hero = await readFile(new URL("components/home/Hero.jsx", ROOT), "utf8");
  const watch = await readFile(new URL("public/animations/hero-watch.svg", ROOT), "utf8");

  assert.match(hero, /\/animations\/hero-watch\.svg/);
  assert.match(watch, /@keyframes second-sweep/);
  assert.match(watch, /animation-duration:\s*60s/);
  assert.match(watch, /prefers-reduced-motion:\s*reduce/);
});
