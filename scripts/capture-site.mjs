/**
 * Captures real screenshots of the running IJESTM site for use as video footage.
 *
 * WHY THIS EXISTS
 * ---------------
 * The walkthrough scenes were previously hand-drawn approximations of the UI.
 * Anyone familiar with the real site spots that instantly. This script captures
 * the actual React app instead, so the video shows the real product rather than
 * a redrawing of it.
 *
 * USAGE
 * -----
 *   1. In the IJESTM site repo:  npm run dev        (serves on :3000)
 *   2. Here:                     npm run capture
 *
 * Output: public/captures/*.png at 2x device scale, so the footage stays sharp
 * even when the camera pushes in.
 */

import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, "..", "public", "captures");

const SITE = process.env.IJESTM_URL ?? "http://localhost:3000";

/** Reuse the Chromium already cached by Playwright on this machine. */
const CHROME =
  process.env.CHROME_PATH ??
  `${process.env.HOME}/Library/Caches/ms-playwright/chromium-1234/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;

const WIDTH = 1920;
const HEIGHT = 1080;

/**
 * Screens to capture.
 *  - `settleMs`  time for fonts/data to load before the shutter fires
 *  - `scrollTo`  capture a region further down a long page
 *  - `auth`      page sits behind PrivateRoute; needs a logged-in session
 */
const SHOTS = [
  { name: "home", url: "/", settleMs: 4000 },
  { name: "home-lower", url: "/", settleMs: 4000, scrollTo: 900 },
  { name: "current-issue", url: "/current-issue", settleMs: 4500 },
  { name: "track-manuscript", url: "/track-manuscript", settleMs: 3000 },
  { name: "submit", url: "/submit", settleMs: 4000 },
  { name: "guidelines", url: "/guidelines", settleMs: 3000 },
  { name: "archive", url: "/archive", settleMs: 4000 },
  { name: "editorial-board", url: "/editorial-board", settleMs: 4000 },
  { name: "login", url: "/login", settleMs: 2500 },
];

const run = async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  if (!fs.existsSync(CHROME)) {
    console.error(`Chrome not found at:\n  ${CHROME}\nSet CHROME_PATH to override.`);
    process.exit(1);
  }

  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 2,
  });

  const results = [];

  for (const shot of SHOTS) {
    const page = await context.newPage();
    try {
      const target = `${SITE}${shot.url}`;
      await page.goto(target, { waitUntil: "networkidle", timeout: 45000 }).catch(
        // networkidle can hang on apps that poll; a domcontentloaded fallback
        // plus the settle delay below is enough for a stable screenshot.
        () => page.goto(target, { waitUntil: "domcontentloaded", timeout: 45000 }),
      );

      await page.waitForTimeout(shot.settleMs);

      if (shot.scrollTo) {
        await page.evaluate((y) => window.scrollTo(0, y), shot.scrollTo);
        await page.waitForTimeout(800);
      }

      const file = path.join(OUT_DIR, `${shot.name}.png`);
      await page.screenshot({ path: file, type: "png" });
      const kb = Math.round(fs.statSync(file).size / 1024);
      console.log(`captured  ${shot.name.padEnd(18)} ${String(kb).padStart(5)} KB`);
      results.push({ ...shot, ok: true });
    } catch (err) {
      console.error(`FAILED    ${shot.name}: ${err.message.split("\n")[0]}`);
      results.push({ ...shot, ok: false });
    } finally {
      await page.close().catch(() => {});
    }
  }

  await browser.close();

  const ok = results.filter((r) => r.ok).length;
  console.log(`\n${ok}/${results.length} captured -> public/captures/`);
  if (ok < results.length) process.exitCode = 1;
};

run();
