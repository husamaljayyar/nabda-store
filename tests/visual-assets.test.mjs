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
test("Hero uses the real featured product photograph instead of a drawn watch", async () => {
  const hero = await readFile(new URL("components/home/Hero.jsx", ROOT), "utf8");

  assert.match(hero, /featured\?\.image/);
  assert.match(hero, /images\.products\["monolith-38"\]/);
  assert.match(hero, /<Image[\s\S]*?preload[\s\S]*?object-cover/);
  assert.doesNotMatch(hero, /\/animations\/hero-watch\.svg/);
});
