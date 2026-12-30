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
test("Hero keeps the photo-based clock, live hands and reduced-motion fallback", async () => {
  const hero = await readFile(new URL("components/home/Hero.jsx", ROOT), "utf8");
  const watch = await readFile(new URL("components/home/HeroWatch.jsx", ROOT), "utf8");
  const css = await readFile(new URL("app/globals.css", ROOT), "utf8");

  assert.match(hero, /import HeroWatch/);
  assert.match(hero, /<HeroWatch\b/);
  assert.match(watch, /src="\/images\/hero-watch\.webp"/);
  assert.match(watch, /viewBox="0 0 864 1152"/);
  assert.match(watch, /DIAL_CENTER/);
  assert.match(watch, /DIAL_RADIUS/);
  assert.match(watch, /setInterval/);
  assert.match(watch, /clearInterval/);
  assert.match(watch, /10:10:00/);
  assert.match(css, /\.hero-watch__second-hand/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});
