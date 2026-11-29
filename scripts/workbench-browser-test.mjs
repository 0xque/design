import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const output = fileURLToPath(new URL("../.astro/workbench-dist", import.meta.url));
const local = "http://127.0.0.1";
const workbench = `${local}/workbench/`;
const selectedGroups = new Set(process.argv.slice(2));
const knownGroups = ["capture", "editing", "lookup", "reference"];
for (const group of selectedGroups) assert.ok(knownGroups.includes(group), `Unknown group ${group}`);
const enable = group => !selectedGroups.size || selectedGroups.has(group);
const html = await readFile(resolve(output, "workbench/index.html"), "utf8");
assert.equal((html.match(/<astro-island\b/g) ?? []).length, 20);
const groupOffsets = knownGroups.map(group => html.indexOf(`id="${group}" class="gallery-discipline"`));
for (const [index, offset] of groupOffsets.entries()) {
  assert.ok(offset >= 0, `Missing ${knownGroups[index]} group`);
  const end = groupOffsets[index + 1] ?? html.indexOf("</main>", offset);
  assert.equal((html.slice(offset, end).match(/<astro-island\b/g) ?? []).length, 5);
}
console.log("Static workbench contains four groups and twenty React islands");

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 820 }, reducedMotion: "reduce" });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: local });
  await context.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin !== local) return route.abort();
    const path = decodeURIComponent(url.pathname);
    const file = resolve(output, "." + (path.endsWith("/") ? path + "index.html" : path));
    if (!file.startsWith(output + sep)) return route.abort();
    try { await route.fulfill({ path: file }); }
    catch { await route.fulfill({ status: 404, body: "Missing build asset" }); }
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(workbench);
  const article = id => page.locator(`article#${id}`);
  async function specimen(id) {
    const node = article(id);
    await node.scrollIntoViewIfNeeded();
    await page.waitForFunction(id => {
      const island = document.querySelector(`article#${id} astro-island`);
      return island && !island.hasAttribute("ssr");
    }, id);
    return node;
  }
  const hasText = (locator, text) => locator.getByText(text, { exact: false }).first().waitFor({ state: "visible" });
  const attr = (locator, name) => locator.getAttribute(name);

  if (enable("capture")) {
    const shortcut = await specimen("shortcut-recorder");
    const record = shortcut.getByRole("button", { name: /Record shortcut for/ });
    await record.press("Enter");
    await record.press("Control+k");
    await hasText(shortcut, "Already assigned to Search.");
    await record.press("Control+Shift+u");
    await hasText(shortcut, "Shortcut saved.");
    assert.deepEqual(await shortcut.locator("kbd").allTextContents(), ["Ctrl", "Shift", "U"]);
    await record.press("Enter");
    await record.press("Escape");
    await hasText(shortcut, "Recording canceled.");
    await shortcut.getByRole("button", { name: "Clear", exact: true }).click();
    await hasText(shortcut, "Unassigned");

    const gutter = await specimen("change-gutter");
    const next = gutter.getByRole("button", { name: "Next" });
    await next.press("Enter");
    await hasText(gutter, "Keep the empty draft cached");
    assert.equal(await attr(next, "aria-disabled"), "true");
    await gutter.getByRole("button", { name: "Previous" }).press("Enter");
    assert.equal(await attr(gutter.getByRole("button", { name: "Review line 28" }), "aria-expanded"), "true");
    await gutter.getByRole("button", { name: "Review line 30" }).press("Space");
    assert.equal(await attr(gutter.getByRole("button", { name: "Review line 30" }), "aria-expanded"), "true");

    const files = await specimen("file-dropzone");
    const chooser = page.waitForEvent("filechooser");
    await files.getByRole("button", { name: "Choose files" }).press("Enter");
    await (await chooser).setFiles([
      { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("reject") },
      { name: "cover.png", mimeType: "image/png", buffer: Buffer.from([137, 80, 78, 71]) },
    ]);
    await hasText(files, "notes.txt has an unsupported file type.");
    await hasText(files, "cover.png");
    const drop = await page.evaluateHandle(() => {
      const transfer = new DataTransfer();
      transfer.items.add(new File(["PDF"], "script.pdf", { type: "application/pdf" }));
      return transfer;
    });
    await files.locator(".wb-drop").dispatchEvent("drop", { dataTransfer: drop });
    await drop.dispose();
    await hasText(files, "script.pdf");
    await files.getByRole("button", { name: "Remove cover.png" }).press("Enter");
    assert.equal(await files.getByText("cover.png", { exact: true }).count(), 0);

    const transfer = await specimen("transfer-list");
    const available = transfer.getByRole("listbox", { name: /^Reviewers/ });
    const assigned = transfer.getByRole("listbox", { name: /^Assigned/ });
    await available.selectOption(["mai", "ivo"]);
    await available.press("Enter");
    assert.deepEqual(await assigned.locator("option").allTextContents(), ["Mai Petrov", "Ren Tanaka", "Ivo Mendes"]);
    await assigned.selectOption(["mai", "ivo"]);
    await transfer.getByRole("button", { name: "Remove selected" }).click();
    assert.deepEqual(await assigned.locator("option").allTextContents(), ["Ren Tanaka"]);

    const windowed = await specimen("virtual-list");
    const viewport = windowed.getByRole("listbox", { name: "Session archive" });
    assert.ok(await viewport.getByRole("option").count() < 20);
    await viewport.press("End");
    await viewport.press("Enter");
    await hasText(windowed, "Selected session 20000");
    await viewport.press("Home");
    await viewport.getByRole("option", { name: /Session 00001/ }).waitFor();
    assert.equal(await viewport.getByRole("option", { selected: true }).count(), 0);
    await viewport.press("End");
    await viewport.getByRole("option", { selected: true, name: /20000/ }).waitFor();
    console.log("Capture and review passed");
  }

  if (enable("editing")) {
    const crumbs = await specimen("breadcrumb-overflow");
    const disclosure = crumbs.getByText("…", { exact: true });
    await disclosure.press("Enter");
    await crumbs.getByRole("button", { name: "Interviews" }).waitFor();
    await crumbs.getByRole("button", { name: "Interviews" }).press("Escape");
    assert.equal(await disclosure.evaluate(node => document.activeElement === node), true);
    await disclosure.press("Enter");
    await crumbs.getByRole("button", { name: "Interviews" }).press("Enter");
    assert.equal(await crumbs.locator('[aria-current="page"]').innerText(), "Interviews");

    const tokens = await specimen("token-composer");
    const composer = tokens.getByRole("textbox");
    await page.evaluate(value => navigator.clipboard.writeText(value), "Fieldwork, Drafts;Drafts\nAudio");
    await composer.press("Control+v");
    await tokens.getByRole("button", { name: "Edit Drafts" }).click();
    await composer.fill("Transcripts");
    await composer.press("Enter");
    assert.deepEqual(await tokens.getByRole("list").getByRole("button", { name: /^Edit / }).allTextContents(),
      ["Fieldwork", "Open questions", "Transcripts", "Audio"]);

    const scrubber = await specimen("number-scrubber");
    const slider = scrubber.getByRole("slider");
    await slider.press("Alt+ArrowRight");
    assert.equal(await attr(slider, "aria-valuenow"), "12.55");
    const box = await slider.boundingBox();
    assert.ok(box);
    await page.mouse.move(box.x + 15, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + 39, box.y + box.height / 2, { steps: 4 });
    await page.mouse.up();
    assert.equal(await attr(slider, "aria-valuenow"), "14.55");
    const number = scrubber.getByRole("spinbutton");
    await number.fill("-50");
    await number.press("Enter");
    assert.equal(await number.inputValue(), "-32");

    const stepper = await specimen("validation-stepper");
    const rights = stepper.getByRole("button", { name: "Usage rights", exact: true });
    assert.equal(await attr(rights, "aria-disabled"), "true");
    await rights.press("Enter");
    await stepper.getByRole("button", { name: "Validate step" }).click();
    await hasText(stepper, "Enter at least three characters.");
    await stepper.getByRole("textbox", { name: "Collection name" }).fill("June fieldwork");
    await stepper.getByRole("button", { name: "Validate step" }).click();
    await rights.press("Enter");
    await stepper.getByRole("checkbox", { name: "Usage rights confirmed" }).check();
    await stepper.getByRole("button", { name: "Validate step" }).click();
    await stepper.getByRole("button", { name: "Release", exact: true }).press("Enter");
    await hasText(stepper, "Ready to release");
    await stepper.getByRole("button", { name: "Identify", exact: true }).press("Enter");
    assert.equal(await stepper.getByRole("textbox").inputValue(), "June fieldwork");

    const conflict = await specimen("conflict-resolver");
    const apply = conflict.getByRole("button", { name: "Apply choices" });
    assert.equal(await apply.isDisabled(), true);
    await conflict.getByRole("group", { name: "Title", exact: true }).getByRole("radio", { name: /Incoming/ }).check();
    await conflict.getByRole("group", { name: "Visibility", exact: true }).getByRole("radio", { name: /Local/ }).check();
    await apply.press("Enter");
    await hasText(conflict, "Applied · Studio recordings · Private");
    console.log("Editing and validation passed");
  }

  if (enable("lookup")) {
    const lookup = await specimen("async-combobox");
    const search = lookup.getByRole("combobox");
    await search.fill("a");
    await hasText(lookup, "Loading results");
    await search.fill("signal");
    await lookup.getByRole("option", { name: /Signal map/ }).waitFor();
    await page.waitForTimeout(450);
    assert.equal(await lookup.getByRole("option").count(), 1);
    await search.press("ArrowDown");
    assert.ok(await attr(search, "aria-activedescendant"));
    await search.press("Enter");
    assert.equal(await search.inputValue(), "Signal map");
    assert.equal(await search.evaluate(node => node === document.activeElement), true);
    await search.fill("no such record");
    await hasText(lookup, "No results.");
    await search.fill("error");
    await hasText(lookup, "Could not load results.");
    await search.press("Escape");
    await lookup.getByRole("checkbox", { name: "Simulate offline" }).check();
    await search.focus();
    await hasText(lookup, "Offline. Reconnect to search.");

    const inspector = await specimen("key-value-inspector");
    await inspector.locator("summary").filter({ hasText: "options" }).press("Enter");
    await inspector.getByRole("button", { name: 'Copy options["note"]', exact: true }).click();
    await hasText(inspector, "Copied");
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "  Review first\nKeep this line.");
    await inspector.locator("summary").filter({ hasText: "options" }).press("Enter");
    assert.equal(await inspector.getByRole("button", { name: 'Copy options["note"]', exact: true }).isVisible(), false);

    const scroll = await specimen("scroll-restoration-region");
    const drafts = scroll.getByRole("region", { name: "Drafts history" });
    const reviews = scroll.getByRole("region", { name: "Reviews history" });
    const offset = locator => locator.evaluate(node => node.scrollTop);
    async function moveTo(locator, top) {
      await locator.evaluate((node, top) => { node.scrollTop = top; }, top);
      assert.equal(await offset(locator), top);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    }
    await moveTo(drafts, 192);
    await scroll.getByRole("button", { name: "Reviews", exact: true }).click();
    assert.equal(await offset(reviews), 0);
    await moveTo(reviews, 70);
    await scroll.getByRole("button", { name: "Drafts", exact: true }).click();
    assert.equal(await offset(drafts), 192);
    await scroll.getByRole("button", { name: "Reviews", exact: true }).click();
    assert.equal(await offset(reviews), 70);

    const queue = await specimen("job-queue-controls");
    await queue.getByRole("button", { name: "Retry Build index" }).click();
    const index = queue.getByRole("listitem").filter({ hasText: "Build index" });
    await hasText(index, "Queued · Attempt 2");
    await queue.getByRole("button", { name: "Resume queue" }).click();
    await index.getByRole("progressbar").waitFor();
    await queue.getByRole("button", { name: "Pause queue" }).click();
    await queue.getByRole("button", { name: "Cancel Build index" }).click();
    await hasText(index, "Canceled");
    await queue.getByRole("button", { name: "Resume queue" }).click();
    await hasText(queue.getByRole("listitem").filter({ hasText: "Render waveform" }), "Complete");

    const available = await specimen("availability-picker");
    const start = available.getByRole("button", { name: "09:00", exact: true });
    await start.press("Enter");
    await available.getByRole("button", { name: "10:30", exact: true }).press("Enter");
    await hasText(available, "10:00 is unavailable.");
    await start.press("ArrowRight");
    const second = available.getByRole("button", { name: "09:30", exact: true });
    assert.equal(await second.evaluate(node => node === document.activeElement), true);
    await second.press("Space");
    await hasText(available, "Selected 09:00–09:30");
    assert.equal(await attr(available.getByRole("button", { name: /^10:00, unavailable/ }), "aria-disabled"), "true");
    console.log("Lookup and scheduling passed");
  }

  if (enable("reference")) {
    const measure = await specimen("measurement-field");
    await hasText(measure, "31.75");
    await measure.getByRole("textbox", { name: "Printed width" }).fill("1 mm");
    await measure.getByRole("combobox", { name: "Convert to" }).selectOption("in");
    await hasText(measure, "5/127");
    await measure.getByRole("textbox", { name: "Printed width" }).fill("1 kg");
    await hasText(measure, "Unknown unit");

    const rail = await specimen("route-status-rail");
    await hasText(rail, "Speaker timing is missing");
    await rail.getByRole("button", { name: "Editorial review Blocked" }).press("Enter");
    await hasText(rail, "Requires a transcript");
    await rail.getByRole("button", { name: "Noise restoration Skipped" }).press("Enter");
    await hasText(rail, "passed the noise check");
    assert.equal(await attr(rail.getByRole("button", { name: "Transcription Error" }), "aria-current"), "step");

    const image = await specimen("hotspot-annotations");
    const pin = image.getByRole("button", { name: "Annotation 3: Guide point" });
    const relative = () => pin.evaluate(node => {
      const mark = node.getBoundingClientRect();
      const artwork = node.parentElement.querySelector("img").getBoundingClientRect();
      return (mark.left + mark.width / 2 - artwork.left) / artwork.width;
    });
    const initial = await relative();
    await image.getByRole("button", { name: "Zoom in" }).press("Enter");
    await hasText(image, "150%");
    assert.ok(Math.abs(await relative() - initial) < 0.005);
    await image.getByRole("button", { name: "Guide point", exact: true }).press("Space");
    await hasText(image, "marks the lower drafting guide");
    assert.equal(await attr(pin, "aria-pressed"), "true");

    const shortcuts = await specimen("shortcuts-overlay");
    const trigger = shortcuts.getByRole("button", { name: "View shortcuts" });
    await trigger.press("Enter");
    const dialog = shortcuts.getByRole("dialog", { name: "Keyboard shortcuts" });
    await dialog.waitFor();
    assert.equal(await dialog.getByText("Editor", { exact: true }).count(), 0);
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.equal(await trigger.evaluate(node => node === document.activeElement), true);
    await shortcuts.getByRole("checkbox", { name: "Include editor bindings" }).check();
    await trigger.press("Enter");
    const filter = dialog.getByRole("searchbox", { name: "Search shortcuts" });
    await filter.fill("Alt+Right");
    await hasText(dialog, "Increase by a fine step");
    assert.equal(await dialog.getByText("Save a label", { exact: true }).count(), 0);
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });

    const range = await specimen("code-range-selector");
    await range.getByRole("spinbutton", { name: "First line" }).fill("2");
    await range.getByRole("spinbutton", { name: "Last line" }).fill("3");
    await range.getByRole("button", { name: "Select lines" }).press("Enter");
    const textarea = range.getByRole("textbox", { name: "excerpt.js" });
    assert.equal(await textarea.evaluate(node => node.value.slice(node.selectionStart, node.selectionEnd)),
      "  const startIndex = start - 1\n  const selected = lines.slice(startIndex, end)");
    await hasText(range, "Selected 2:1–3:48.");
    console.log("Measurement and reference passed");
  }

  for (const theme of ["dark", "light"]) {
    await page.setViewportSize({ width: 320, height: 780 });
    const toggle = page.getByRole("button", { name: "Light mode" });
    if (theme === "light") await toggle.press("Space");
    else await toggle.press("ArrowLeft");
    assert.equal(await page.locator("html").getAttribute("data-gallery-theme"), theme);
    assert.equal(await toggle.evaluate(node => getComputedStyle(node).outlineStyle), "solid");
    assert.ok(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches));
    const tiles = page.locator(".wb-page .gallery-tile");
    assert.equal(await tiles.count(), 20);
    const overflow = await tiles.evaluateAll(articles => articles.flatMap(article => {
      const box = article.getBoundingClientRect();
      const sample = article.querySelector(".wb-sample");
      return box.left < 0 || box.right > innerWidth || sample.scrollWidth > sample.clientWidth ? [article.id] : [];
    }));
    assert.deepEqual(overflow, [], `320px overflow in ${theme} mode`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  const smallBreadcrumb = await specimen("breadcrumb-overflow");
  const returnToLeaf = smallBreadcrumb.getByRole("button", { name: "Return to June session" });
  if (await returnToLeaf.isVisible()) await returnToLeaf.click();
  await smallBreadcrumb.getByText("…", { exact: true }).press("Enter");
  await smallBreadcrumb.getByRole("button", { name: "Interviews" }).press("Escape");
  const smallOverlay = await specimen("shortcuts-overlay");
  await smallOverlay.getByRole("button", { name: "View shortcuts" }).press("Enter");
  const dialog = smallOverlay.getByRole("dialog");
  const bounds = await dialog.boundingBox();
  assert.ok(bounds && bounds.x >= 0 && bounds.x + bounds.width <= 320);
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.deepEqual(errors, []);
  console.log("Both themes, visible keyboard focus, reduced-motion context, and 320px layout passed");
} finally {
  await browser.close();
}
