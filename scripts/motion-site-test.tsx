import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import React, {act} from "react";
import {createRoot} from "react-dom/client";
import {Window} from "happy-dom";
import {HookDemo} from "../src/design/HookDemo";
import {HookSource} from "../src/design/HookSource";
import {hooks} from "../src/design/hook-docs";

const win = new Window();
const paths = new Set(hooks.flatMap(hook => hook.example.files));
const opened: string[] = [];
let clipboard = "";
Object.assign(globalThis, {
  window: win, document: win.document, IS_REACT_ACT_ENVIRONMENT: true,
  fetch: async (url: string) => {
    const file = url.slice("/library/".length);
    assert.ok(paths.has(file), url);
    opened.push(file);
    return new Response(readFileSync(resolve("public/library", file), "utf8"));
  },
});
Object.defineProperty(globalThis, "navigator", {configurable: true, value: {
  clipboard: {async writeText(text: string) { clipboard = text; }},
}});

const host = win.document.createElement("main");
win.document.body.append(host);
const root = createRoot(host);
const click = (selector: string) => act(async () => { host.querySelector<HTMLButtonElement>(selector)?.click(); });
const stage = () => host.querySelector(".hook-stage > section");
const variantClasses = new Set<string>();

for (const hook of hooks) {
  await act(() => root.render(<HookDemo key={hook.name} name={hook.name} labels={hook.examples} keys={hook.keys}/>));
  const first = stage()?.className;
  assert.ok(first, hook.name);
  assert.ok(host.textContent?.includes(hook.keys[0]));
  variantClasses.add(first);
  await click(".hook-demo-switch button:nth-of-type(2)");
  const second = stage()?.className;
  assert.ok(second, hook.name);
  assert.notEqual(second, first);
  assert.ok(host.textContent?.includes(hook.keys[1]));
  variantClasses.add(second);
  await click(".hook-demo-switch button:nth-of-type(1)");
  assert.equal(stage()?.className, first);
}
assert.equal(variantClasses.size, 14);

const first = hooks[0];
await act(() => root.render(<><HookDemo name={first.name} labels={first.examples} keys={first.keys}/><HookSource files={first.example.files}/></>));
await act(() => {
  const select = host.querySelector<HTMLSelectElement>(".hook-motion-select select");
  assert.ok(select);
  select.value = "reduced";
  select.dispatchEvent(new win.Event("change", {bubbles: true}));
});
await click(".hook-pendulum button:nth-of-type(2)");
assert.equal(host.querySelector(".hook-pendulum line")?.getAttribute("transform"), "rotate(35 100 82)");

await act(async () => {
  const details = host.querySelector<HTMLDetailsElement>(".hook-source");
  assert.ok(details);
  details.open = true;
  await win.happyDOM.whenAsyncComplete();
});
await act(async () => {
  assert.ok(opened.includes(first.example.entry));
  await new Promise<void>(resolve => setImmediate(resolve));
});
assert.equal(host.querySelector(".hook-source pre code")?.textContent, readFileSync(resolve("public/library", first.example.entry), "utf8"));
await click(".hook-source button");
assert.equal(clipboard, readFileSync(resolve("public/library", first.example.entry), "utf8"));
assert.match(host.querySelector(".hook-source [role=status]")?.textContent ?? "", /Copied/);

await act(async () => {
  const select = host.querySelector<HTMLSelectElement>(".hook-source select");
  assert.ok(select);
  select.value = "hooks/core/frame.ts";
  select.dispatchEvent(new win.Event("change", {bubbles: true}));
});
await act(async () => { await new Promise<void>(resolve => setImmediate(resolve)); });
assert.equal(host.querySelector(".hook-source pre code")?.textContent, readFileSync(resolve("public/library/hooks/core/frame.ts"), "utf8"));
await act(() => root.unmount());
await win.close();
console.log("Hooks UI: 14 distinct mounted example variants, reduced-motion control, exact dependency preview and clipboard copy PASS");
