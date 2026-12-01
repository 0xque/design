import assert from "node:assert/strict";
import React, {act, StrictMode, useLayoutEffect, useRef, useState} from "react";
import {createRoot} from "react-dom/client";
import {renderToString} from "react-dom/server";
import {Window} from "happy-dom";
import {useElasticDrag, type ElasticRelease} from "../public/library/hooks/useElasticDrag";
import {useGesture, type GestureEnd, type GestureSample} from "../public/library/hooks/useGesture";
import {useFluidReorder} from "../public/library/hooks/useFluidReorder";
import {useProximity} from "../public/library/hooks/useProximity";
import {useSharedLayout} from "../public/library/hooks/useSharedLayout";
import {useMotionTimeline} from "../public/library/hooks/useMotionTimeline";
import {mockClock} from "./motion-clock";

const gestureTime = mockClock();
const events: {sample: GestureSample; context: number; reason: GestureEnd}[] = [];
function GestureFixture() {
  const output = useRef<HTMLOutputElement>(null);
  const gesture = useGesture<HTMLButtonElement, number>({
    now: gestureTime.clock.now,
    onMove: ({delta}) => { if (output.current) output.current.value = String(delta.x); },
    onEnd: (sample, context, reason) => events.push({sample, context, reason}),
  });
  return <><button {...gesture.bind(1)} onKeyDown={event => { if (event.key === "Escape") gesture.cancel(); }}>One</button>
    <button {...gesture.bind(2)}>Two</button><output ref={output}/></>;
}

const dragTime = mockClock();
const releases: ElasticRelease[] = [];
const changes: [number, GestureEnd][] = [];
let dragRenders = 0;
function ElasticFixture() {
  const [target, setTarget] = useState(0);
  const meter = useRef<HTMLOutputElement>(null);
  dragRenders++;
  const {spring, bind, held} = useElasticDrag<HTMLButtonElement>({
    target, bounds: [0, 100], clock: dragTime.clock,
    resolveTarget(release) { releases.push(release); return release.projected >= 50 ? 100 : 0; },
    onTargetChange(next, why) { changes.push([next, why]); setTarget(next); },
  });
  useLayoutEffect(() => spring.subscribe(({position}) => { if (meter.current) meter.current.value = String(position); }), [spring]);
  return <><button {...bind} aria-pressed={held} onClick={event => { if (event.detail === 0) setTarget(target === 0 ? 100 : 0); }}>Move</button>
    <output ref={meter}>0</output><span data-target={target}/></>;
}

const commits: number[][] = [];
function ReorderFixture({external}: {external: readonly number[]}) {
  const reorder = useFluidReorder({keys: external, onReorder: order => commits.push(order)});
  return <><ol>{reorder.order.map(key => <li key={key}>{key}</li>)}</ol>
    <button onClick={() => { reorder.start(10); reorder.preview(2); }}>Preview</button>
    <button onClick={reorder.commit}>Commit</button>
    <button onClick={reorder.cancel}>Cancel</button>
    <button onClick={() => reorder.move(30, 0)}>Move directly</button></>;
}

function ProximityFixture() {
  const [point, setPoint] = useState<number | null>(null);
  const {weights, nearest} = useProximity([0, 10, 20], point, {radius: 10, spread: .5});
  return <><button onFocus={() => setPoint(15)} onBlur={() => setPoint(null)}>Focus</button>
    <output>{nearest}:{weights[0].toFixed(3)},{weights[1].toFixed(3)},{weights[2].toFixed(3)}</output></>;
}

const timelineTime = mockClock();
function TimelineFixture() {
  const output = useRef<HTMLOutputElement>(null);
  const timeline = useMotionTimeline(0, {clock: timelineTime.clock});
  useLayoutEffect(() => timeline.subscribe(({progress, playing}) => {
    if (output.current) output.current.value = `${progress.toFixed(2)}:${playing}`;
  }), [timeline]);
  return <><button onClick={() => timeline.play({duration: 100})}>Play</button>
    <button onClick={() => timeline.play({duration: 100, to: 0})}>Reverse</button>
    <button onClick={timeline.pause}>Pause</button><button onClick={() => timeline.seek(.25)}>Seek</button>
    <output ref={output}>0.00:false</output></>;
}

function LayoutFixture({reducedMotion}: {reducedMotion?: boolean}) {
  const [side, setSide] = useState(false);
  const item = useRef<HTMLSpanElement>(null);
  const layout = useSharedLayout({
    elements: () => item.current ? [[123, item.current]] : [],
    scale: true, reducedMotion,
  });
  useLayoutEffect(() => { layout.play(); }, [side]);
  return <><p>{!side && <span data-layout="left" ref={item}>item</span>}</p>
    <aside>{side && <span data-layout="right" ref={item}>item</span>}</aside>
    <button onClick={() => { layout.capture(); setSide(!side); }}>Move</button></>;
}

assert.equal(typeof document, "undefined");
for (const fixture of [<GestureFixture/>, <ElasticFixture/>, <ReorderFixture external={[10,20,30]}/>, <ProximityFixture/>, <TimelineFixture/>, <LayoutFixture/>]) {
  assert.match(renderToString(fixture), /<button/);
}

const win = new Window();
Object.assign(globalThis, {window: win, document: win.document, IS_REACT_ACT_ENVIRONMENT: true});
const host = win.document.createElement("main");
win.document.body.append(host);
const root = createRoot(host);
const render = (node: React.ReactNode) => act(() => root.render(<StrictMode>{node}</StrictMode>));
const buttons = () => Array.from(host.querySelectorAll("button"));
const text = () => host.querySelector("output")?.textContent;
const click = (index: number) => act(() => buttons()[index].click());
const pointer = (node: ReturnType<typeof buttons>[number], type: string, pointerId: number, clientX: number, pointerType = "touch", isPrimary = true, button = 0) =>
  act(() => { node.dispatchEvent(new win.PointerEvent(type, {bubbles: true, cancelable: true, pointerId, clientX, clientY: 0, pointerType, isPrimary, button})); });

await render(<GestureFixture/>);
const [one, two] = buttons();
await pointer(one, "pointerdown", 1, 5, "mouse", true, 2);
assert.equal(one.hasPointerCapture(1), false);
await pointer(one, "pointerdown", 1, 5);
assert.equal(one.hasPointerCapture(1), true);
await pointer(two, "pointerdown", 2, 90, "pen");
await pointer(one, "pointerdown", 3, 60, "touch", false);
assert.equal(two.hasPointerCapture(2), false);
assert.equal(one.hasPointerCapture(3), false);
gestureTime.step(16);
await pointer(one, "pointermove", 2, 100);
assert.equal(text(), "");
await pointer(two, "pointermove", 1, 20);
assert.equal(text(), "");
await pointer(one, "pointermove", 1, 21);
assert.equal(text(), "16");
await pointer(one, "pointercancel", 1, 21);
assert.equal(one.hasPointerCapture(1), false);
assert.equal(events.at(-1)?.reason, "pointercancel");
assert.deepEqual(events.at(-1)?.sample.velocity, {x: 0, y: 0});
await pointer(two, "pointerdown", 4, 0, "pen");
gestureTime.step(32);
await pointer(two, "pointermove", 4, 24, "pen");
await pointer(two, "pointerup", 4, 24, "pen");
assert.equal(events.at(-1)?.context, 2);
assert.ok(Math.abs((events.at(-1)?.sample.velocity.x ?? 0) - 600) < 1e-8);
assert.equal(events.at(-1)?.sample.maxDelta.x, 24);
await pointer(two, "pointerdown", 5, 0, "mouse");
gestureTime.step(48);
await pointer(two, "pointermove", 5, 24, "mouse");
gestureTime.step(150);
await pointer(two, "pointerup", 5, 24, "mouse");
assert.equal(events.at(-1)?.sample.velocity.x, 0);
await pointer(one, "pointerdown", 6, 0);
await pointer(one, "lostpointercapture", 6, 0);
assert.equal(events.at(-1)?.reason, "lostcapture");
await pointer(one, "pointerdown", 7, 0);
await act(() => { one.dispatchEvent(new win.KeyboardEvent("keydown", {bubbles: true, key: "Escape"})); });
assert.equal(events.at(-1)?.reason, "cancel");
await pointer(one, "pointerdown", 8, 0);
const priorEvents = events.length;

await render(<ElasticFixture/>);
assert.equal(one.hasPointerCapture(8), false);
assert.equal(events.length, priorEvents);
const [drag] = buttons();
await pointer(drag, "pointerdown", 1, 10);
assert.equal(drag.getAttribute("aria-pressed"), "true");
await act(() => dragTime.step(16));
await pointer(drag, "pointermove", 1, -30);
assert.equal(text(), "-8");
await pointer(drag, "pointercancel", 1, -30);
assert.deepEqual(changes.at(-1), [0, "pointercancel"]);
await act(() => dragTime.step(3000));
assert.equal(text(), "0");
await pointer(drag, "pointerdown", 2, 10);
await act(() => dragTime.step(3016));
await pointer(drag, "pointermove", 2, 70);
await pointer(drag, "pointerup", 2, 70);
assert.deepEqual(changes.at(-1), [100, "release"]);
assert.ok(Math.abs((releases.at(-1)?.velocity ?? 0) - 1500) < 1e-8);
assert.equal(releases.at(-1)?.position, 60);
const count = dragRenders;
await act(() => dragTime.step(3048));
assert.ok(Number(text()) > 60);
assert.equal(dragRenders, count);
await act(() => {
  win.happyDOM.settings.device.prefersReducedMotion = "reduce";
  win.dispatchEvent(new win.Event("resize"));
});
assert.equal(text(), "100");
assert.equal(dragTime.pending, 0);
await click(0);
assert.equal(text(), "0");
assert.equal(dragTime.pending, 0);
win.happyDOM.settings.device.prefersReducedMotion = "no-preference";

await render(<ReorderFixture external={[10, 20, 30]}/>);
const keys = () => Array.from(host.querySelectorAll("li"), item => Number(item.textContent));
await click(0);
assert.deepEqual(keys(), [20, 30, 10]);
assert.deepEqual(commits, []);
await click(2);
assert.deepEqual(keys(), [10, 20, 30]);
await click(0);
await render(<ReorderFixture external={[10, 30]}/>);
assert.deepEqual(keys(), [10, 30]);
await click(1);
assert.deepEqual(commits, []);
await click(0);
await click(1);
await click(3);
assert.deepEqual(commits, [[30, 10], [30, 10]]);

await render(<ProximityFixture/>);
assert.equal(text(), "-1:0.000,0.000,0.000");
await act(() => buttons()[0].focus());
assert.equal(text(), "1:0.011,0.607,0.607");

await render(<TimelineFixture/>);
await click(0);
await act(() => timelineTime.step(40));
assert.equal(text(), "0.40:true");
await click(1);
assert.equal(text(), "0.40:true");
await act(() => timelineTime.step(65));
assert.equal(text(), "0.30:true");
await click(2);
assert.equal(timelineTime.pending, 0);
assert.equal(text(), "0.30:false");
await click(3);
assert.equal(text(), "0.25:false");
await click(0);
await act(() => timelineTime.step(10_000));
assert.equal(text(), "1.00:false");
await click(1);
assert.equal(timelineTime.pending, 1);

const animations: {node: unknown; frames: Keyframe[]; cancelCount: number}[] = [];
win.HTMLElement.prototype.getBoundingClientRect = function () {
  const variant = this.getAttribute("data-layout");
  return new win.DOMRect(variant === "left" ? 0 : 50, 0, variant === "left" ? 25 : 50, 20);
};
Object.defineProperty(win.HTMLElement.prototype, "animate", {value: function (this: unknown, frames: Keyframe[]) {
  const entry = {node: this, frames, cancelCount: 0};
  animations.push(entry);
  return {cancel() { entry.cancelCount++; }, finished: new Promise(() => {})};
}});
await render(<LayoutFixture/>);
assert.equal(timelineTime.pending, 0);
const left = host.querySelector("[data-layout=left]");
await click(0);
const right = host.querySelector("[data-layout=right]");
assert.notEqual(left, right);
assert.equal(animations[0].node, right);
assert.equal(animations[0].frames[0].transform, "translate(-50px,0px) scale(0.5,1)");
await click(0);
assert.equal(animations[0].cancelCount, 1);
assert.equal(animations[1].frames[0].transform, "translate(50px,0px) scale(2,1)");
await render(<LayoutFixture reducedMotion/>);
assert.equal(animations[1].cancelCount, 1);
await click(0);
assert.equal(animations.length, 2);
await render(<LayoutFixture reducedMotion={false}/>);
await click(0);
assert.equal(animations.length, 3);
await act(() => root.unmount());
assert.equal(animations[2].cancelCount, 1);
await win.close();
console.log("Motion React: SSR and StrictMode, touch/pen/mouse ownership, cancellation and capture cleanup, velocity handoff, system reduction, no frame renders, reorder transactions, proximity, timeline and keyed layout PASS");
