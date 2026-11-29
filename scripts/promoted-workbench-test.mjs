import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.env.TEST_URL || "http://127.0.0.1:18770/";
const expected = {
  "shortcut-recorder": ["ShortcutRecorder", "input"],
  "file-dropzone": ["FileDropzone", "input"],
  "token-composer": ["TokenComposer", "input"],
  "number-scrubber": ["NumberScrubber", "input"],
  "async-combobox": ["AsyncCombobox", "input"],
  "measurement-field": ["UnitAwareMeasurementField", "input"],
  "breadcrumb-overflow": ["BreadcrumbOverflow", "spatial-ui"],
  "scroll-restoration-region": ["ScrollRestorationRegion", "spatial-ui"],
  "shortcuts-overlay": ["InPageShortcutsOverlay", "spatial-ui"],
  "conflict-resolver": ["ConflictResolver", "spatial-ui"],
  "change-gutter": ["ChangeGutter", "data"],
  "key-value-inspector": ["KeyValueInspector", "data"],
  "job-queue-controls": ["JobQueueControls", "data"],
  "availability-picker": ["AvailabilityPicker", "data"],
  "virtual-list": ["VirtualList", "data"],
  "code-range-selector": ["CodeRangeSelector", "data"],
};
const excluded = {
  "hotspot-annotations": "HotspotImageAnnotations",
  "validation-stepper": "ValidationStepper",
  "route-status-rail": "RouteStatusRail",
  "transfer-list": "TransferList",
};
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 840 }, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(base);
  const specimen = id => page.locator(`article#${id}`);
  async function ready(id) {
    const tile = specimen(id);
    await tile.scrollIntoViewIfNeeded();
    await tile.locator("astro-island:not([ssr])").waitFor({ state: "visible" });
    return tile;
  }

  const registryResponse = await page.request.get(new URL("library/registry.json", base).href);
  assert.ok(registryResponse.ok(), "public registry loads");
  const registry = await registryResponse.json();
  const entries = registry.components.filter(entry => entry.files.some(file => file.startsWith("components/")));
  assert.deepEqual(entries.map(entry => entry.specimen).sort(), Object.keys(expected).sort());
  const verified = new Set();
  for (const entry of entries) {
    const [name, category] = expected[entry.specimen];
    const sourcePath = `components/${name}.tsx`;
    assert.equal(entry.name, name);
    assert.equal(entry.discipline, category);
    assert.equal(await page.locator(`#${category} article#${entry.specimen}`).count(), 1);
    const link = specimen(entry.specimen).getByRole("link", { name: /^Download .* source$/ });
    assert.equal(await link.getAttribute("href"), "/library/" + sourcePath);
    assert.ok(entry.files.includes(sourcePath));
    for (const file of entry.files) {
      if (verified.has(file)) continue;
      const sourceResponse = await page.request.get(new URL("library/" + file, base).href);
      assert.ok(sourceResponse.ok(), "download " + file);
      const contents = await sourceResponse.text();
      assert.ok(!contents.trimStart().startsWith("<!DOCTYPE"), "download must be source for " + file);
      if (file.startsWith("components/") && file.endsWith(".tsx")) {
        assert.ok(contents.includes("export function " + name) || contents.includes("export const " + name));
        assert.ok(!contents.includes("../../library/Primitives"), "public sources resolve colocated dependencies");
      }
      verified.add(file);
    }
  }
  for (const [id, name] of Object.entries(excluded)) {
    assert.equal(await specimen(id).count(), 0);
    assert.ok(!registry.components.some(entry => entry.name === name));
    assert.equal((await page.request.get(new URL(`library/components/${name}.tsx`, base).href)).status(), 404);
  }

  const lookups = await ready("async-combobox");
  const input = lookups.getByRole("combobox");
  assert.equal(await input.inputValue(), "Font inventory");
  await lookups.getByRole("button", { name: "Fail next search" }).click();
  await input.fill("ar");
  await lookups.getByText("Loading results…").waitFor();
  await lookups.getByText("Could not load results.").waitFor();
  await lookups.getByRole("button", { name: "Retry lookup" }).click();
  await lookups.getByRole("option", { name: /Archive log/ }).waitFor();
  await input.press("ArrowDown");
  await input.press("Enter");
  assert.equal(await input.inputValue(), "Archive log");
  await lookups.getByRole("checkbox", { name: "Simulate offline" }).check();
  await input.focus();
  await lookups.getByText("Offline. Reconnect to search.").waitFor();
  await lookups.getByRole("checkbox", { name: "Simulate offline" }).uncheck();
  await input.fill("does not exist");
  await lookups.getByText("No results.").waitFor();

  const dropzone = await ready("file-dropzone");
  const list = dropzone.getByRole("list", { name: "Selected files" });
  await list.getByText("layout-reference.png").waitFor();
  await dropzone.getByRole("button", { name: "Add example PNG" }).click();
  await list.getByText("detail-reference.png").waitFor();
  await dropzone.getByRole("button", { name: "Try a blocked file" }).click();
  await dropzone.getByText("notes.txt has an unsupported file type.").waitFor();
  assert.equal(await list.getByRole("listitem").count(), 2);
  await dropzone.getByRole("button", { name: "Remove detail-reference.png" }).press("Enter");
  assert.equal(await list.getByRole("listitem").count(), 1);
  assert.equal(await dropzone.getByRole("button", { name: "Choose files" }).evaluate(el => document.activeElement === el), true);

  await page.setViewportSize({ width: 320, height: 805 });
  for (const theme of ["dark", "light"]) {
    await page.evaluate(theme => { localStorage.setItem("design-theme", theme); }, theme);
    await page.reload();
    await page.waitForFunction(theme => document.documentElement.dataset.galleryTheme === theme, theme);
    for (const id of Object.keys(expected)) {
      const tile = await ready(id);
      const dimensions = await tile.evaluate(el => [el, el.querySelector(".gallery-stage"), el.querySelector(".gallery-workbench-sample"), el.querySelector("astro-island")].map(
        node => ({ className: node.className, scroll: node.scrollWidth, width: node.clientWidth }),
      ));
      for (const { className, scroll, width } of dimensions) {
        assert.ok(scroll <= width + 2, `${theme}/320: ${id} ${className} overflows ${scroll}/${width}`);
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, id);
    }
  }
  assert.deepEqual(errors, []);
  console.log("PASS 16 curated specimens, complete source downloads, 4 exclusions, lookup recovery, file validation, and both themes at 320px.");
} finally {
  await browser.close();
}
