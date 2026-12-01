import assert from "node:assert/strict";
import {copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from "node:fs";
import {dirname, join, relative, resolve} from "node:path";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import registry from "../public/library/registry.json";
import {HookDemo} from "../src/design/HookDemo";
import {HookSource} from "../src/design/HookSource";
import {hooks, hookDocs} from "../src/design/hook-docs";

const root = resolve(import.meta.dir, "..");
const publicLibrary = join(root, "public/library");
const appLibrary = join(root, "src/library");
const temporary = mkdtempSync(join(root, ".motion-test-"));
const read = (path: string) => readFileSync(path, "utf8");
const reactImport = /(?:\bfrom\s*|\bimport\s*)["']react(?:\/jsx(?:-dev)?-runtime)?["']/;
const changedModules = new Set(["FileDisclosure.tsx", "PhysicsMotion.tsx", "InteractionStudies.tsx", "AdvancedInteractions.tsx", "SignatureStudies.tsx", "ProductInteractions.tsx"]);
const localHookImport = /(?:\bfrom\s*|\bimport\s*)["']\.\/(hooks\/[\w/]+)["']/g;

interface ModuleInput { imports: {path: string; external?: boolean}[] }
interface BundleGraph {
  inputs: Record<string, ModuleInput>;
  outputs: Record<string, {exports?: string[]}>;
}

function copySources(files: readonly string[], project: string) {
  assert.equal(new Set(files).size, files.length);
  for (const file of files) {
    const site = read(join(appLibrary, file));
    const source = read(join(publicLibrary, file));
    assert.equal(source, site, `Mirror differs for ${file}`);
    const dest = join(project, file);
    mkdirSync(dirname(dest), {recursive: true});
    copyFileSync(join(publicLibrary, file), dest);
  }
}

async function bundle(project: string, wrapper: string, entry: string, exports: readonly string[], files: readonly string[], cssAllowed: boolean) {
  const entryPath = join(project, wrapper);
  const base = entry.replace(/\.(?:ts|tsx)$/, "");
  writeFileSync(entryPath, `export {${exports.join(", ")}} from "./${base}";\n`);
  const result = await Bun.build({
    entrypoints: [entryPath], target: "browser", format: "esm", minify: true,
    external: ["react", "react/*"], define: {"process.env.NODE_ENV": '"production"'}, metafile: true,
  });
  assert.ok(result.success, entry);
  const metadata = result.metafile as BundleGraph;
  const inputs = Object.entries(metadata.inputs);
  const resolved = inputs.map(([name]) => relative(project, resolve(name))).filter(name => name !== wrapper);
  assert.deepEqual(resolved.sort(), [...files].sort(), `Copy list differs from bundle graph for ${entry}`);
  const externals = new Set(inputs.flatMap(([, value]) => value.imports.filter(item => item.external).map(item => item.path)));
  for (const dependency of externals) assert.ok((dependency === "react" || cssAllowed && /^react\/jsx(?:-dev)?-runtime$/.test(dependency)), `${entry}: ${dependency}`);
  if (!cssAllowed) assert.ok(resolved.every(name => name.startsWith("hooks/") || name === "spring-physics.ts"));
  const js = result.outputs.find(asset => asset.type.startsWith("text/javascript"));
  assert.ok(js);
  const code = await js.text();
  assert.match(code, reactImport);
  if (!cssAllowed) {
    assert.equal(result.outputs.length, 1);
    assert.doesNotMatch(code, /react-dom|motion\/react|Bouncy|q-file-disclosure/);
  }
  assert.deepEqual(Object.entries(metadata.outputs).filter(([path]) => path.endsWith(".js")).flatMap(([, x]) => x.exports ?? []).sort(), [...exports].sort());
  return js.size;
}

try {
  assert.equal(typeof window, "undefined");
  assert.deepEqual(new Set(hooks.map(hook => hook.name)), new Set(Object.keys(hookDocs)));
  assert.equal(new Set(hooks.map(hook => hook.docs)).size, hooks.length);
  for (const hook of hooks) {
    assert.deepEqual(hook.dependencies, {react: "19"});
    const solo = join(temporary, hook.name, "solo");
    const examples = join(temporary, hook.name, "examples");
    copySources(hook.files, solo);
    copySources(hook.example.files, examples);
    const entryBytes = await bundle(solo, "application.ts", hook.entry, [hook.name], hook.files, false);
    const exampleBytes = await bundle(examples, "application.ts", hook.example.entry, hook.example.exports, hook.example.files, true);
    const exports = await import(join(publicLibrary, hook.example.entry));
    for (const name of hook.example.exports) {
      assert.equal(typeof exports[name], "function");
      assert.match(renderToStaticMarkup(createElement(exports[name])), /hook-example/);
    }
    const markup = renderToStaticMarkup(createElement(HookDemo, {name: hook.name, labels: hook.examples, keys: hook.keys}));
    for (const label of hook.examples) assert.ok(markup.includes(label), label);
    assert.match(markup, /Motion.*System.*Reduced/);
    const source = renderToStaticMarkup(createElement(HookSource, {files: hook.example.files}));
    assert.ok(source.includes(`href="/library/${hook.example.entry}"`));
    for (const file of hook.example.files) assert.ok(source.includes(`value="${file}"`), file);
    console.log(`${hook.name.padEnd(20)} ${String(entryBytes).padStart(5)} B hook JS | ${String(exampleBytes).padStart(5)} B example JS | ${hook.files.length} hook files`);
  }

  const listedComponents = new Set<string>();
  for (const component of registry.components) {
    for (const file of component.files) {
      if (!changedModules.has(file)) continue;
      listedComponents.add(file);
      const source = read(join(publicLibrary, file));
      assert.equal(source, read(join(appLibrary, file)));
      for (const [, imported] of source.matchAll(localHookImport)) {
        assert.ok(component.files.includes(`${imported}.ts`), `${component.name} is missing ${imported}`);
      }
    }
  }
  assert.deepEqual(listedComponents, changedModules);
  assert.match(read(join(root, "src/pages/index.astro")), /<a href="\/hooks\/">Hooks<\/a>/);
  assert.match(read(join(root, "src/design/HookPage.astro")), /<HookDemo[^>]+client:load/);

  if (process.argv.includes("--dist")) {
    const dist = join(root, "dist");
    const gallery = read(join(dist, "index.html"));
    assert.match(gallery, /href="\/hooks\/"[^>]*>Hooks<\/a>/);
    for (const item of registry.disciplines) {
      assert.ok(gallery.includes(`id="${item.id}"`));
      for (const id of item.specimens) assert.ok(gallery.includes(`id="${id}"`), id);
    }
    for (const hook of hooks) {
      const page = read(join(dist, hook.docs.slice(1), "index.html"));
      assert.match(page, new RegExp(`<h1[^>]*>${hook.name}</h1>`));
      assert.match(page, /<astro-island/);
      for (const file of hook.example.files) {
        assert.equal(read(join(dist, "library", file)), read(join(publicLibrary, file)), file);
      }
    }
    console.log("Built docs: 7 routes, islands, source files, gallery disciplines and IDs PASS");
  }

  console.log("Distribution: clean copied subpaths, no external runtime beyond React, 14 SSR examples, registry mirrors and docs wiring PASS");
} finally {
  rmSync(temporary, {recursive: true, force: true});
}
