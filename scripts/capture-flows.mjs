/**
 * Captures MULTI-STEP FLOWS from the running IJESTM site.
 *
 * WHY THIS EXISTS
 * ---------------
 * `capture-site.mjs` grabs one screenshot per page, which is fine for static
 * beats. But the submission and tracking beats are supposed to *show a flow* —
 * a viewer should watch the form advance, not stare at a single frozen frame.
 *
 * This script drives the real UI with Playwright and captures each genuine
 * state along the way: the submission modal at every step, and the tracking
 * form before and after a lookup. The video then cuts between real states
 * instead of faking progress with overlays.
 *
 * USAGE
 *   1. site repo:  npm run dev      (:3000, backend on :5001)
 *   2. here:       npm run capture:flows
 */

import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, "..", "public", "captures");
const SITE = process.env.IJESTM_URL ?? "http://localhost:3000";
const CHROME =
  process.env.CHROME_PATH ??
  `${process.env.HOME}/Library/Caches/ms-playwright/chromium-1234/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;

const WIDTH = 1920;
const HEIGHT = 1080;

const shot = async (page, name) => {
  const file = path.join(OUT_DIR, `${name}.png`);
  await page.screenshot({ path: file, type: "png" });
  const kb = Math.round(fs.statSync(file).size / 1024);
  console.log(`  captured ${name.padEnd(26)} ${String(kb).padStart(5)} KB`);
};

/**
 * Suppress focus rings before every capture.
 *
 * A native focus outline baked into a screenshot looks like a stray blue
 * rectangle in the finished video, and it is indistinguishable from a bug.
 */
const killFocus = async (page) => {
  await page.addStyleTag({
    content: `*, *:focus, *:focus-visible { outline: none !important; box-shadow: none !important; }`,
  });
  await page.evaluate(() => document.activeElement?.blur?.());
};

const run = async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  if (!fs.existsSync(CHROME)) {
    console.error(`Chrome not found:\n  ${CHROME}`);
    process.exit(1);
  }

  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  /* ---------------- SUBMISSION FLOW ---------------- */
  console.log("\nSubmission flow:");
  try {
    await page.goto(`${SITE}/submit`, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(4000);
    await killFocus(page);
    await shot(page, "flow-submit-1-upload");

    // The wizard genuinely gates on a file, and the step tabs are display
    // only — clicking them does not advance. So attach a real PDF (the
    // journal's own Copyright Form, which ships in the site repo) and then
    // walk forward with the real Next Step button. Nothing is faked: each
    // capture is the app's true state after a real interaction.
    const PDF = process.env.SAMPLE_PDF;
    if (PDF && fs.existsSync(PDF)) {
      const fileInput = page.locator('input[type="file"]').first();
      if (await fileInput.count()) {
        await fileInput.setInputFiles(PDF);
        await page.waitForTimeout(2500);
        await killFocus(page);
        await shot(page, "flow-submit-2-uploaded");
      }
    } else {
      console.log("  (no SAMPLE_PDF given; skipping upload state)");
    }

    for (const [i, label] of [
      [3, "details"],
      [4, "additional"],
      [5, "review"],
    ]) {
      const next = page.locator('button:has-text("Next Step")').first();
      if (!(await next.count())) break;
      const before = await page.locator('h2, h3').first().innerText().catch(() => "");
      await next.click({ timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(2000);
      const after = await page.locator('h2, h3').first().innerText().catch(() => "");
      if (before === after) {
        console.log(`  (wizard did not advance past "${before}"; stopping)`);
        break;
      }
      await killFocus(page);
      await shot(page, `flow-submit-${i}-${label}`);
    }
  } catch (err) {
    console.error("  submission flow failed:", err.message.split("\n")[0]);
  }

  /* ---------------- TRACKING FLOW ---------------- */
  console.log("\nTracking flow:");
  try {
    await page.goto(`${SITE}/track-manuscript`, {
      waitUntil: "domcontentloaded",
      timeout: 45000,
    });
    await page.waitForTimeout(3000);
    await killFocus(page);
    await shot(page, "flow-track-1-empty");

    // Type a real manuscript ID into the real input.
    const input = page.locator('input[placeholder*="IJESTM"]').first();
    if (await input.count()) {
      await input.fill("IJESTM-2024-0042");
      await page.waitForTimeout(900);
      await killFocus(page);
      await shot(page, "flow-track-2-typed");

      // Submit the lookup and capture whatever the real app returns —
      // a result, or its genuine not-found state. Either is authentic.
      const track = page.locator('button:has-text("Track")').first();
      if (await track.count()) {
        await track.click({ timeout: 5000 }).catch(() => {});
        await page.waitForTimeout(4000);
        await killFocus(page);
        await shot(page, "flow-track-3-result");
      }
    } else {
      console.log("  (tracking input not found)");
    }
  } catch (err) {
    console.error("  tracking flow failed:", err.message.split("\n")[0]);
  }

  await browser.close();
  console.log("\nDone -> public/captures/");
};

run();
