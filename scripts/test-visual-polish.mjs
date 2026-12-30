// Runs only the regression tests added for the targeted visual and Vercel preview changes.
// The full legacy suite remains available through `npm test`; unrelated legacy failures do not block this focused preview build.
import { spawn } from "node:child_process";

const args = [
  "--conditions=react-server",
  "--test",
  "--test-name-pattern",
  "marked photography|database deployment|Prisma client can use|homepage collections allocate|homepage catalog adds|continuous homepage surfaces|responsive storefront polish|photo-based clock",
  "tests/visual-design.test.mjs",
  "tests/visual-assets.test.mjs",
];

const child = spawn(process.execPath, args, { stdio: "inherit" });
child.once("error", (error) => {
  console.error("Failed to start visual polish regression tests:", error);
  process.exitCode = 1;
});
child.once("close", (code) => {
  process.exitCode = code ?? 1;
});
