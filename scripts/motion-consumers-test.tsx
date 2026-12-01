import assert from "node:assert/strict";
import {resolve} from "node:path";
import React, {act, StrictMode, useState} from "react";
import {createRoot} from "react-dom/client";
import {renderToStaticMarkup} from "react-dom/server";
import {Window} from "happy-dom";
import {mockClock} from "./motion-clock";

const win = new Window();
const clock = mockClock();
Object.assign(globalThis, {
  window: win, document: win.document, Node: win.Node, Element: win.Element,
  SVGElement: win.SVGElement, HTMLElement: win.HTMLElement, Event: win.Event,
  ResizeObserver: win.ResizeObserver, matchMedia: win.matchMedia.bind(win),
  getComputedStyle: win.getComputedStyle.bind(win),
  requestAnimationFrame: clock.clock.request, cancelAnimationFrame: clock.clock.cancel,
  IS_REACT_ACT_ENVIRONMENT: true,
});
const origin = performance.now();
const rect = win.HTMLElement.prototype.getBoundingClientRect;
win.HTMLElement.prototype.getBoundingClientRect = function () {
  if (this.matches(".ai-range-track")) return new win.DOMRect(0, 0, 200, 12);
  if (this.matches(".is-reorder-grid")) return new win.DOMRect(0, 0, 320, 320);
  if (this.matches("td[data-column],th[data-column]")) {
    const row = this.parentElement;
    const box = row?.parentElement;
    const x = row ? Array.from(row.children).indexOf(this) * 100 : 0;
    const y = row && box ? Array.from(box.children).indexOf(row) * 20 : 0;
    return new win.DOMRect(x, y, 100, 20);
  }
  return rect.call(this);
};
const flips: {frames: Keyframe[]; cancelled: boolean}[] = [];
Object.defineProperty(win.HTMLElement.prototype, "animate", {
  value: function (frames: Keyframe[]) {
    const flip = {frames, cancelled: false};
    if (this.matches("td[data-column],th[data-column]")) flips.push(flip);
    return {cancel() { flip.cancelled = true; }, finished: new Promise(() => {})};
  },
});

async function modules(base: string) {
  const [interaction, signature, advanced, physics, product, disclosure] = await Promise.all([
    import(resolve(base, "InteractionStudies.tsx")) as Promise<typeof import("../src/library/InteractionStudies")>,
    import(resolve(base, "SignatureStudies.tsx")) as Promise<typeof import("../src/library/SignatureStudies")>,
    import(resolve(base, "AdvancedInteractions.tsx")) as Promise<typeof import("../src/library/AdvancedInteractions")>,
    import(resolve(base, "PhysicsMotion.tsx")) as Promise<typeof import("../src/library/PhysicsMotion")>,
    import(resolve(base, "ProductInteractions.tsx")) as Promise<typeof import("../src/library/ProductInteractions")>,
    import(resolve(base, "FileDisclosure.tsx")) as Promise<typeof import("../src/library/FileDisclosure")>,
  ]);
  return {...interaction, ...signature, ...advanced, ...physics, ...product, ...disclosure};
}

const current = await modules("src/library");
const spring = {stiffness: 170, damping: 22, mass: 1};
const dock = ["Red", "Blue", "Green"].map(id => ({id, label: id, icon: id[0]}));
const table = [{id: "a", cells: {a: "A", b: "3"}, sortValues: {b: 3}}, {id: "b", cells: {a: "B", b: "1"}, sortValues: {b: 1}}];
const items = ["alpha", "beta", "gamma"].map(id => ({id, label: id, content: id}));
const initialColumns = [{id: "a", label: "Record", width: 100}, {id: "b", label: "Rank", width: 100}];
const noChange = () => {};

function initialMarkup(components: typeof current) {
  const {ElasticDrawer, FluidReorderGrid, MomentumHandoff, ElasticRangeSlider, VariableTypography, ProximityDock, SpringPlayground, AdvancedDataTable, FileDisclosure} = components;
  return renderToStaticMarkup(<>
    <ElasticDrawer value={0} onSnapChange={noChange}>Body</ElasticDrawer>
    <FluidReorderGrid items={items} onReorder={noChange}/>
    <MomentumHandoff title="Card" artwork="Artwork" expanded={false} onExpandedChange={noChange}/>
    <ElasticRangeSlider value={[25, 75]} onChange={noChange}/>
    <VariableTypography text="ABC"/>
    <ProximityDock items={dock}/>
    <SpringPlayground config={spring} onConfigChange={noChange}/>
    <AdvancedDataTable columns={initialColumns} rows={table} onColumnsChange={noChange}/>
    <FileDisclosure filename="notes.txt" defaultOpen/>
  </>);
}

if (process.env.MOTION_BASELINE_LIBRARY) {
  const actual = initialMarkup(current);
  const baseline = initialMarkup(await modules(process.env.MOTION_BASELINE_LIBRARY));
  assert.equal(actual, baseline);
  console.log(`Motion first-party SSR: exact baseline markup match for nine specimens (${actual.length} characters)`);
}

const drawerTargets: number[] = [];
function GalleryFixture() {
  const {ElasticDrawer, FluidReorderGrid, MomentumHandoff, ElasticRangeSlider, VariableTypography, ProximityDock, SpringPlayground, AdvancedDataTable} = current;
  const [snap, setSnap] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [order, setOrder] = useState(items.map(item => item.id));
  const [range, setRange] = useState<[number, number]>([25, 75]);
  const [columns, setColumns] = useState(initialColumns);
  const [sort, setSort] = useState<import("../src/library/ProductInteractions").TableSort>(null);
  return <><ElasticDrawer value={snap} onSnapChange={next => {drawerTargets.push(next); setSnap(next);}}>Body</ElasticDrawer>
    <FluidReorderGrid items={order.flatMap(id => items.filter(item => item.id === id))} onReorder={setOrder}/>
    <MomentumHandoff title="Card" artwork="Artwork" expanded={expanded} onExpandedChange={setExpanded}/>
    <ElasticRangeSlider value={range} onChange={setRange}/>
    <VariableTypography text="ABC" showWeights/>
    <ProximityDock items={dock}/>
    <SpringPlayground config={spring} onConfigChange={noChange}/>
    <AdvancedDataTable columns={columns} rows={table} onColumnsChange={setColumns} sort={sort} onSortChange={setSort}/>
  </>;
}

const host = win.document.createElement("main");
win.document.body.append(host);
const root = createRoot(host);
await act(() => root.render(<StrictMode><GalleryFixture/></StrictMode>));
const select = (selector: string) => {
  const node = host.querySelector(selector);
  assert.ok(node, selector);
  return node;
};
const key = (selector: string, value: string) => act(() => {
  select(selector).dispatchEvent(new win.KeyboardEvent("keydown", {bubbles: true, cancelable: true, key: value}));
});
const pointer = (selector: string, type: string, pointerId: number, clientX: number, clientY: number) => act(() => {
  select(selector).dispatchEvent(new win.PointerEvent(type,
    {bubbles: true, cancelable: true, pointerId, clientX, clientY, pointerType: "touch", isPrimary: true, button: 0}));
});
const click = (selector: string) => act(() => {
  select(selector).dispatchEvent(new win.MouseEvent("click", {bubbles: true, cancelable: true, detail: 0}));
});

await key(".is-drawer-handle", "End");
assert.equal(select(".is-drawer-handle").getAttribute("aria-valuenow"), "100");
await act(() => clock.step(origin + 2000));
await pointer(".is-drawer-handle", "pointerdown", 9, 100, 100);
assert.ok(select(".is-drawer-handle").hasPointerCapture(9));
await pointer(".is-drawer-handle", "pointermove", 9, 100, 20);
assert.equal(select(".is-drawer").getAttribute("data-position"), "1.0741");
await pointer(".is-drawer-handle", "pointercancel", 9, 100, 20);
assert.equal(select(".is-drawer-handle").hasPointerCapture(9), false);
assert.deepEqual(drawerTargets, [1, 1]);

await key(".is-reorder-tile[data-id=alpha]", "ArrowRight");
assert.equal(select(".is-reorder-grid").getAttribute("data-order"), "beta,alpha,gamma");
const beta = select(".is-reorder-tile[data-id=beta]");
await pointer(".is-reorder-tile[data-id=beta]", "pointerdown", 10, 10, 10);
await pointer(".is-reorder-tile[data-id=beta]", "pointermove", 10, 240, 10);
assert.equal(select(".is-reorder-grid").getAttribute("data-order"), "alpha,gamma,beta");
assert.equal(select(".is-reorder-tile[data-id=beta]"), beta);
assert.ok(beta.hasPointerCapture(10));
await key(".is-reorder-tile[data-id=beta]", "Escape");
assert.equal(select(".is-reorder-grid").getAttribute("data-order"), "beta,alpha,gamma");
assert.equal(beta.hasPointerCapture(10), false);
await pointer(".is-reorder-tile[data-id=beta]", "pointerdown", 11, 10, 10);
await pointer(".is-reorder-tile[data-id=beta]", "pointermove", 11, 240, 10);
await pointer(".is-reorder-tile[data-id=beta]", "pointerup", 11, 240, 10);
assert.equal(select(".is-reorder-grid").getAttribute("data-order"), "alpha,gamma,beta");
assert.equal(select(".is-reorder-tile[data-id=beta]"), beta);

await pointer(".sig-momentum-grab", "pointerdown", 12, 16, 170);
await pointer(".sig-momentum-grab", "pointermove", 12, 16, 80);
await pointer(".sig-momentum-grab", "pointerup", 12, 16, 80);
assert.equal(select(".sig-momentum-grab").getAttribute("aria-expanded"), "true");
assert.ok(Number(select(".sig-momentum").getAttribute("data-velocity")) > 0);
assert.equal(select(".sig-momentum").getAttribute("data-held"), "false");

await key(".ai-range-thumb", "ArrowLeft");
assert.equal(select(".ai-range").getAttribute("data-low"), "24");
await pointer(".ai-range-thumb", "pointerdown", 13, 12, 0);
await pointer(".ai-range-thumb", "pointermove", 13, -50, 0);
assert.ok(Number(select(".ai-range").getAttribute("data-over")) < 0);
await pointer(".ai-range-thumb", "lostpointercapture", 13, -50, 0);
assert.equal(select(".ai-range").getAttribute("data-dragging"), "false");
await act(() => clock.step(origin + 4000));
assert.equal(select(".ai-range").getAttribute("data-over"), "0.000");

await act(() => { const button = select(".pm-dock-button[aria-label=Blue]"); if (button instanceof win.HTMLElement) button.focus(); });
assert.equal(select(".pm-dock-button[aria-label=Blue] .pm-dock-tip").getAttribute("data-visible"), "true");
await act(() => { const glyphs = select(".ai-type"); if (glyphs instanceof win.HTMLElement) glyphs.focus(); });
await key(".ai-type", "ArrowRight");
await act(() => clock.step(origin + 6000));
assert.equal(select(".ai-type-cell").getAttribute("data-weight"), "800");

await click(".pm-spring-replay");
await act(() => clock.step(origin + 7500));
assert.equal(select(".pm-spring").getAttribute("data-time"), "1.65000");

assert.deepEqual(Array.from(host.querySelectorAll("tr[data-row]"), row => row.getAttribute("data-row")), ["a", "b"]);
await click("th[data-column=b] .pi-column-title");
assert.deepEqual(Array.from(host.querySelectorAll("tr[data-row]"), row => row.getAttribute("data-row")), ["b", "a"]);
assert.ok(flips.some(flip => String(flip.frames[0]?.transform).includes("-20px")));
const firstFlips = flips.slice();
await key("th[data-column=b] .pi-column-grip", "ArrowLeft");
assert.equal(select("th[data-column]").getAttribute("data-column"), "b");
assert.ok(firstFlips.every(flip => flip.cancelled));
const pendingBeforeUnmount = flips.filter(flip => !flip.cancelled);
assert.ok(pendingBeforeUnmount.length > 0);
await act(() => root.unmount());
assert.ok(pendingBeforeUnmount.every(flip => flip.cancelled));

await win.close();
console.log("Motion original consumers: drawer keyboard/cancel, grid preview/cancel/commit/stable identity, momentum, range release, dock focus, typography, playground replay and table sort/reorder/WAAPI cleanup PASS");
