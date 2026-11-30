import assert from "node:assert/strict";
import React, {act, StrictMode, useLayoutEffect} from "react";
import {createRoot} from "react-dom/client";
import {renderToString} from "react-dom/server";
import {Window} from "happy-dom";
import {useSpring} from "../public/library/hooks/useSpring";
import {FileDisclosure} from "../src/library/FileDisclosure";
import {mockClock} from "./motion-clock";

let renders = 0;
const springClock = mockClock();
function Instrument({reducedMotion}: {reducedMotion?: boolean}) {
  renders++;
  const spring = useSpring(0, {clock: springClock.clock, reducedMotion});
  useLayoutEffect(() => spring.subscribe(({position}) => {
    const plot = document.querySelector("#fixture-plot");
    plot?.setAttribute("x2", position.toFixed(3));
  }), [spring]);
  return <section><button onClick={() => spring.animateTo(100)}>Send pulse</button>
    <svg aria-label="Custom instrument"><line id="fixture-plot" x1="0" x2="0" y1="4" y2="4"/></svg>
  </section>;
}

assert.equal(typeof window, "undefined");
assert.match(renderToString(<Instrument/>), /x2="0"/);
assert.match(renderToString(<FileDisclosure filename="notes.txt" defaultOpen/>), /data-progress="1.0000"/);

const win = new Window();
Object.assign(globalThis, {
  window: win,
  document: win.document,
  matchMedia: win.matchMedia.bind(win),
  ResizeObserver: win.ResizeObserver,
  IS_REACT_ACT_ENVIRONMENT: true,
});
const disclosureClock = mockClock();
globalThis.requestAnimationFrame = disclosureClock.clock.request;
globalThis.cancelAnimationFrame = disclosureClock.clock.cancel;
const frameOrigin = performance.now();
const host = document.createElement("div");
document.body.append(host);
const root = createRoot(host);
const show = (reducedMotion?: boolean, open?: boolean) => <StrictMode><Instrument reducedMotion={reducedMotion}/>
  <FileDisclosure filename="notes.txt" open={open}><input aria-label="Details"/></FileDisclosure>
</StrictMode>;

await act(() => root.render(show()));
const count = renders;
await act(() => host.querySelector("button")?.click());
for (let t = 16; t <= 192; t += 16) await act(() => springClock.step(t));
const plot = host.querySelector("line");
assert.ok(Number(plot?.getAttribute("x2")) > 10);
assert.equal(renders, count);
await act(() => root.render(show(true)));
assert.equal(plot?.getAttribute("x2"), "100.000");
assert.equal(springClock.pending, 0);
await act(() => host.querySelector("summary")?.dispatchEvent(new win.MouseEvent("click", {bubbles:true, cancelable:true})));
const disclosure = host.querySelector("details");
assert.equal(disclosure?.getAttribute("data-expanded"), "true");
await act(() => disclosureClock.step(frameOrigin + 120));
const inFlight = Number(disclosure?.getAttribute("data-progress"));
assert.ok(inFlight > 0 && inFlight < 1);
const input = host.querySelector("input");
input?.focus();
await act(() => root.render(show(true, false)));
assert.equal(disclosure?.getAttribute("open"), "");
assert.equal(disclosure?.getAttribute("data-progress"), inFlight.toFixed(4));
assert.equal(document.activeElement, host.querySelector("summary"));
await act(() => disclosureClock.step(frameOrigin + 6_000));
assert.ok(!disclosure?.hasAttribute("open"));
assert.equal(disclosureClock.pending, 0);
await act(() => root.render(show(true, true)));
assert.equal(disclosureClock.pending, 1);
await act(() => root.unmount());
assert.equal(disclosureClock.pending, 0);
await win.close();
console.log("Motion vertical slice: copied useSpring, SSR, StrictMode, reduced motion, zero frame renders, disclosure interruption/focus and cleanup PASS");
