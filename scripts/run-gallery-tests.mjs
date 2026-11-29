import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { createServer } from "node:net";
import { once } from "node:events";

const root = fileURLToPath(new URL("../", import.meta.url));
const probe = createServer();
probe.listen(0, "127.0.0.1");
await once(probe, "listening");
const { port } = probe.address();
await new Promise((resolve, reject) => probe.close(error => error ? reject(error) : resolve()));
const url = "http://127.0.0.1:" + port + "/";
const server = spawn(process.execPath, ["node_modules/astro/bin/astro.mjs", "preview", "--ignore-lock", "--host", "127.0.0.1", "--port", String(port)], { cwd: root, stdio: "inherit" });
const exited = once(server, "exit");
let active;
try {
  let ready = false;
  for (let i = 0; i < 80; i++) {
    if (server.exitCode !== null) throw new Error("Preview exited before startup");
    try {
      const response = await fetch(url);
      if (response.ok) { ready = true; break; }
    } catch {}
    await delay(250);
  }
  if (!ready) throw new Error("Preview did not become ready");
  for (const script of ["discipline-test.mjs", "physics-gallery-test.cjs", "browser-test.mjs", "neutral-motion-test.mjs", "interaction-studies-test.mjs", "file-disclosure-test.mjs", "advanced-interactions-test.mjs", "physical-studies-test.mjs", "signature-studies-test.mjs", "bklit-readout-test.mjs", "product-interactions-test.mjs", "gallery-theme-test.mjs", "website-inputs-test.mjs", "selected-craft-studies-test.mjs","reference-interactions-test.mjs","theme-morph-test.mjs","promoted-workbench-test.mjs"]) {
    console.log("\n=== " + script + " ===");
    active = spawn(process.execPath, ["scripts/" + script], { cwd: root, env: { ...process.env, TEST_URL: url, BASE_URL: url }, stdio: "inherit" });
    const [code, signal] = await once(active, "exit");
    active = undefined;
    if (code !== 0) throw new Error(script + " failed: " + (signal ?? code));
  }
} finally {
  active?.kill("SIGTERM");
  server.kill("SIGTERM");
  await exited;
}
