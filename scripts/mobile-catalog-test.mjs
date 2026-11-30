import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const base = process.env.TEST_URL || "http://127.0.0.1:18750/";
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const registry = await (await page.request.get(base + "library/registry.json")).json();
  assert.equal(registry.nativeCatalog.platform, "Android / Jetpack Compose");
  const inventory = await (await page.request.get(base + "library/mobile-inventory.json")).json();
  assert.equal(inventory.license, "MIT");
  assert.match(inventory.sourceCommit, /^[a-f0-9]{40}$/);
  assert.equal(new Set(inventory.components.map(component => component.id)).size, 6);
  assert.equal(inventory.components.length, 6);
  for (const component of inventory.components) {
    for (const file of component.nativeSources) {
      const path = "mobile/src/main/kotlin/art/querencia/mobile/" + file;
      const response = await page.request.get(base + "library/mobile/" + path);
      assert.equal(response.status(), 200, file);
      assert.equal(await response.text(), await readFile("native/compose/" + path, "utf8"));
    }
    assert.ok(component.trackSources.every(path => path.startsWith("android/app/src/main/java/art/querencia/track/")));
  }
  for (const path of ["README.md", "NOTICE.md", "LICENSE", "settings.gradle.kts", "build.gradle.kts", "gradle.properties", "gradlew", "demo/build.gradle.kts", "mobile/build.gradle.kts", "gradle/wrapper/gradle-wrapper.properties", "demo/src/main/AndroidManifest.xml", "demo/src/main/kotlin/art/querencia/mobile/demo/DemoActivity.kt"]) {
    const response = await page.request.get(base + "library/mobile/" + path);
    assert.equal(response.status(), 200, path);
    assert.equal(await response.text(), await readFile("native/compose/" + path, "utf8"));
  }
  const wrapper = await page.request.get(base + "library/mobile/gradle/wrapper/gradle-wrapper.jar");
  assert.equal(wrapper.status(), 200);
  assert.deepEqual(await wrapper.body(), await readFile("native/compose/gradle/wrapper/gradle-wrapper.jar"));
  for (const path of ["local.properties", ".gradle/configuration-cache", "demo/build/outputs/apk/debug/demo-debug.apk"]) {
    assert.equal((await page.request.get(base + "library/mobile/" + path)).status(), 404);
  }
  const manifest = await readFile("native/compose/demo/src/main/AndroidManifest.xml", "utf8");
  assert.ok(!manifest.includes("android.intent.category.HOME"));
  assert.ok(!manifest.includes("uses-permission"));
  await page.goto(base, { waitUntil: "networkidle" });
  assert.equal(await page.locator(".gallery-tile").count(), 76, "native components must not duplicate web tiles");
  await page.getByRole("link", { name: "Mobile", exact: true }).click();
  await page.waitForURL("**/mobile/");
  assert.equal(await page.locator("[data-native-component]").count(), 6);
  assert.equal(await page.getByRole("navigation", { name: "Native components" }).getByRole("link").count(), 6);
  const toggle = page.getByRole("button", { name: "Light mode" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await toggle.focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator("html").getAttribute("data-gallery-theme"), "light");
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(await page.locator("html").getAttribute("data-gallery-theme"), "light");
  await page.locator("#gesture-drawer summary").focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator("#gesture-drawer details").evaluate(element => element.open), true);
  await page.screenshot({ path: "/tmp/querencia-mobile-catalog-light.png", fullPage: true });
  await toggle.click();
  assert.equal(await page.locator("html").getAttribute("data-gallery-theme"), "dark");
  for (const width of [360, 320]) {
    await page.setViewportSize({ width, height: 800 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, width + " px overflow");
  }
  await page.screenshot({ path: "/tmp/querencia-mobile-catalog-dark-320.png", fullPage: true });
  await page.getByRole("link", { name: "Web gallery", exact: true }).click();
  assert.equal(await page.locator("html").getAttribute("data-gallery-theme"), "dark");
  assert.deepEqual(errors, []);
  console.log("PASS native catalog: six distinct Compose entries, exact downloadable sources/wrapper, source provenance, no APK/config exposure, preserved web gallery, theme/keyboard/reduced-motion and 320/360 px");
} finally { await browser.close(); }
