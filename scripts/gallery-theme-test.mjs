import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

try {
  const screenshots = process.env.THEME_SCREENSHOT_DIR;
  if (screenshots) await mkdir(screenshots, { recursive: true });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(process.env.TEST_URL || "http://127.0.0.1:18759/");
  const toggle = page.getByRole("button", { name: "Light mode", exact: true });
  assert.equal(await toggle.count(), 1);
  assert.equal(await toggle.getAttribute("aria-pressed"), "false");

  const stages = page.locator(".gallery-stage");
  const stageColors = () => stages.evaluateAll(elements =>
    elements.map(element => getComputedStyle(element).backgroundColor));
  const dark = await stageColors();
  assert.equal(dark.length, await page.locator(".gallery-tile").count());
  assert.ok(dark.length >= 65);
  assert.ok(dark.every(color => color === "rgb(17, 17, 20)"));

  const canvases = await page.locator(".gallery-stage canvas:not(.ref-vanish-particles)").all();
  assert.equal(canvases.length, 4);

  async function readCanvases(previous = []) {
    const means = [];
    for (const [index, canvas] of canvases.entries()) {
      await canvas.scrollIntoViewIfNeeded();
      const result = await page.waitForFunction(([element, before]) => {
        if (element.closest("astro-island")?.hasAttribute("ssr")) return false;
        const { data } = element.getContext("2d").getImageData(0, 0, element.width, element.height);
        let count = 0;
        let total = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (!data[i + 3]) continue;
          total += data[i];
          count++;
        }
        if (!count) return false;
        const mean = total / count;
        return before === undefined || Math.abs(mean - before) > 40 ? { mean } : false;
      }, [await canvas.elementHandle(), previous[index]]);
      means.push((await result.jsonValue()).mean);
      await result.dispose();
    }
    return means;
  }

  const productRoots = page.locator(".product-stage .pi-root");
  const productColors = () => productRoots.evaluateAll(elements => elements.map(element => getComputedStyle(element).backgroundColor));
  assert.deepEqual(await productColors(), Array(6).fill("rgb(32, 32, 35)"));
  const darkPixels = await readCanvases();

  if (screenshots) {
    for (const stage of await stages.all()) await stage.scrollIntoViewIfNeeded();
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: join(screenshots, "desktop-dark.png") });
  }

  await toggle.press("Space");
  assert.equal(await toggle.getAttribute("aria-pressed"), "true");
  assert.equal(await toggle.evaluate(element => element === document.activeElement), true);
  assert.equal(await page.locator("html").evaluate(element => getComputedStyle(element).colorScheme), "light");
  assert.ok((await stageColors()).every(color => color === "rgb(236, 238, 242)"));

  assert.deepEqual(await productColors(), Array(6).fill("rgb(255, 255, 255)"));
  const brushColors = await page.locator("#linked-data-brushing [data-series-marker]").evaluateAll(nodes => nodes.map(node => getComputedStyle(node).fill));
  assert.equal(new Set(brushColors).size, 4);

  await readCanvases(darkPixels);

  const liquidMenu = page.locator("#liquid-menu").getByRole("button", { name: "Create" });
  await liquidMenu.click();
  const menu = page.locator(".mp-liquid-list");
  assert.equal(await menu.evaluate(element => getComputedStyle(element).backgroundColor), "rgb(255, 255, 255)");
  await page.keyboard.press("Escape");
  const category = page.getByRole("button", { name: "Category: All", exact: true });
  await category.click();
  const popover = page.locator(".q-pop");
  assert.equal(await popover.evaluate(element => getComputedStyle(element).backgroundColor), "rgb(244, 245, 248)");
  await page.keyboard.press("Escape");

  const file = page.locator("#file-disclosure");
  await file.getByRole("button", { name: "Expanded" }).click();
  const disclosure = file.locator(".q-file-disclosure");
  await page.waitForFunction(() => document.querySelector(".q-file-disclosure")?.dataset.theme === "light");
  await toggle.press("Enter");
  await page.waitForFunction(() => document.querySelector(".q-file-disclosure")?.dataset.theme === "dark");
  assert.equal(await disclosure.evaluate(element => element.open), true);
  await toggle.press("Enter");
  assert.equal(await toggle.getAttribute("aria-pressed"), "true");

  if (screenshots) {
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: join(screenshots, "desktop-light.png") });
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  assert.equal(await toggle.getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator("html").getAttribute("data-gallery-theme"), "light");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  assert.equal(await toggle.evaluate(element => getComputedStyle(element).transitionDuration), "0s");
  if (screenshots) await page.screenshot({ path: join(screenshots, "mobile-light.png") });

  await toggle.press("Enter");
  await page.reload();
  assert.equal(await toggle.getAttribute("aria-pressed"), "false");
  assert.equal(await page.locator("html").getAttribute("data-gallery-theme"), "dark");
  if (screenshots) await page.screenshot({ path: join(screenshots, "mobile-dark.png") });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const before = await toggle.boundingBox();
  await toggle.click();
  await page.waitForFunction(() => document.getAnimations().some(animation =>
    animation.animationName === "gallery-theme-reveal"
  ));
  await page.waitForFunction(() => !document.documentElement.classList.contains("gallery-theme-reveal"));
  assert.equal(await toggle.getAttribute("aria-pressed"), "true");
  assert.deepEqual(await toggle.boundingBox(), before);
  await page.reload();
  assert.equal(await toggle.getAttribute("aria-pressed"), "true");
  console.log("PASS animated reveal from the existing header button and persisted theme");

  assert.deepEqual(errors, []);
  console.log(`PASS global theme for ${dark.length} stages, four raster canvases, transient menus, state, keyboard, storage and mobile`);
} finally {
  await browser.close();
}
