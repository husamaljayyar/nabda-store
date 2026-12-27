import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

function luminance(hex) {
  const channels = [1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16) / 255);
  const linear = channels.map((value) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(foreground, background) {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

test("Nabda body, muted and accent text meet WCAG AA on the paper surface", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const token = (name) => {
    const match = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, "i"));
    assert.ok(match, `Missing ${name} theme token`);
    return match[1];
  };

  const paper = token("paper");
  assert.ok(contrastRatio(token("ink"), paper) >= 4.5);
  assert.ok(contrastRatio(token("muted"), paper) >= 4.5);
  assert.ok(contrastRatio(token("pulse"), paper) >= 4.5);
});

test("light hero accent and paper copy meet WCAG AA against the dark hero surface", () => {
  assert.ok(contrastRatio("#e6a17f", "#171915") >= 4.5);
  assert.ok(contrastRatio("#f2ede4", "#1b1d18") >= 4.5);
  assert.ok(contrastRatio("#e0805c", "#20251d") >= 4.5);
});
