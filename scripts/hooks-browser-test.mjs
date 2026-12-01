import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createRequire} from "node:module";

const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = new URL(process.env.TEST_URL || "http://127.0.0.1:18759/");
const deep = new URL("/hooks/elastic-drag/", base).href;
const expected = await readFile(new URL("../public/library/hooks/core/frame.ts", import.meta.url));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

async function hydrated(page) {
  await page.waitForFunction(() => {
    const islands = [...document.querySelectorAll("#hook-detail astro-island")];
    return islands.length === 2 && islands.every(island => !island.hasAttribute("ssr"));
  });
}

async function openSource(page) {
  const source = page.locator(".hook-source");
  await source.locator("summary").press("Enter");
  await source.locator("select").selectOption("hooks/core/frame.ts");
  await source.locator("pre code").waitFor();
  // A previously loaded file can be replaced after React commits the selection.
  await page.waitForFunction(text => document.querySelector(".hook-source pre code")?.textContent === text, expected.toString());
  return source;
}

try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({viewport: {width, height: 900}, acceptDownloads: true});
    try {
      await context.grantPermissions(["clipboard-read", "clipboard-write"], {origin: base.origin});
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      if (width === 1440) {
        await page.goto(base.href);
        await page.getByRole("link", {name: "Hooks", exact: true}).click();
        await page.getByRole("heading", {name: "useSpring", exact: true}).waitFor();
        await page.getByRole("link", {name: "useElasticDrag", exact: true}).click();
        await page.waitForURL(deep);
      } else {
        assert.equal((await page.goto(deep))?.status(), 200);
      }

      await page.getByRole("heading", {name: "useElasticDrag", exact: true}).waitFor();
      await page.getByRole("button", {name: "Light mode", exact: true}).click();
      await page.reload();
      await hydrated(page);
      assert.equal(await page.locator("html").getAttribute("data-gallery-theme"), "light");

      const motion = page.locator(".hook-motion-select select");
      await motion.selectOption("reduced");
      const shuttle = page.getByRole("slider", {name: "Shuttle position"});
      await shuttle.press("ArrowRight");
      assert.equal(await shuttle.getAttribute("aria-valuenow"), "50");
      assert.equal(await shuttle.evaluate(handle => handle.style.left), "50%");
      const liftToggle = page.getByRole("group", {name: "Example"}).getByRole("button", {name: "Lift"});
      await liftToggle.press("Enter");
      const lift = page.getByRole("button", {name: "Move lift"});
      await lift.press("ArrowUp");
      assert.equal(await liftToggle.getAttribute("aria-pressed"), "true");
      assert.equal(await lift.evaluate(handle => handle.style.bottom), "50px");

      const source = await openSource(page);
      assert.equal(await source.locator("pre code").textContent(), expected.toString());
      const [download] = await Promise.all([
        page.waitForEvent("download"), source.getByRole("link", {name: "Download file"}).click(),
      ]);
      assert.equal(download.suggestedFilename(), "frame.ts");
      assert.deepEqual(await readFile(await download.path()), expected);
      await source.getByRole("button", {name: "Copy source"}).click();
      await source.getByText("Copied.", {exact: true}).waitFor();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), expected.toString());
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);

      if (width === 390) {
        // Simulate a denied/unavailable Clipboard API in this test page only.
        await page.evaluate(() => Object.defineProperty(navigator, "clipboard", {
          configurable: true,
          value: {writeText: async () => { throw new DOMException("Denied", "NotAllowedError"); }},
        }));
        await source.getByRole("button", {name: "Copy source"}).click();
        await source.getByText("Select the source text to copy it.", {exact: true}).waitFor();
        assert.equal(await source.locator("pre code").textContent(), expected.toString());
      }
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  }
  console.log("PASS Hooks deep link, variants, keyboard, reduced motion, theme, exact preview/download/clipboard, and copy fallback");
} finally {
  await browser.close();
}
