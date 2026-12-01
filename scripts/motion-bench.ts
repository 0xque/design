import assert from "node:assert/strict";
import {createSpring} from "../public/library/hooks/core/spring";
import {createFrameLoop} from "../public/library/hooks/core/frame";
import {mockClock} from "./motion-clock";

const warmups = 5;
const samples = 30;
const virtualFrames = 240;
const msPerFrame = 16;
let checksum = 0;

function springs(count: number) {
  const clock = mockClock();
  const signals = Array.from({length: count}, () => createSpring(0, {clock: clock.clock}).signal);
  const unsubscribers = signals.map(signal => signal.subscribe(state => { checksum += state.position; }));
  const started = performance.now();
  for (let i = 0; i < virtualFrames; i++) {
    if (i % 30 === 0) {
      const target = (i / 30) % 2 ? 0 : 1;
      for (const signal of signals) signal.animateTo(target);
    }
    clock.step((i + 1) * msPerFrame);
  }
  const elapsed = performance.now() - started;
  for (const signal of signals) signal.stop();
  for (const unsubscribe of unsubscribers) unsubscribe();
  assert.equal(clock.pending, 0);
  return elapsed;
}

function playheads(count: number) {
  const clock = mockClock();
  const loops = Array.from({length: count}, () => createFrameLoop(clock.clock));
  const started = performance.now();
  for (const loop of loops) {
    let elapsed = 0;
    loop.start(dt => {
      elapsed += dt;
      checksum += Math.min(1, elapsed / .64);
      return elapsed < .64;
    });
  }
  for (let i = 0; i < virtualFrames; i++) clock.step((i + 1) * msPerFrame);
  const elapsed = performance.now() - started;
  assert.equal(clock.pending, 0);
  return elapsed;
}

console.log(`Bun ${Bun.version}, ${process.platform}/${process.arch}: ${warmups} warmups and ${samples} timed samples per workload, ${virtualFrames} virtual steps at ${msPerFrame} ms.`);
for (const [name, run] of [
  ["1 spring, 8 targets", () => springs(1)],
  ["16 springs, 8 targets each", () => springs(16)],
  ["100 springs, 8 targets each", () => springs(100)],
  ["32 fixed-duration frame loops", () => playheads(32)],
] as const) {
  for (let i = 0; i < warmups; i++) run();
  const durations = Array.from({length: samples}, run).sort((a, b) => a - b);
  const median = (durations[14] + durations[15]) / 2;
  const p95 = durations[Math.ceil(samples * .95) - 1];
  console.log(`${name.padEnd(32)} median ${median.toFixed(3)} ms | p95 ${p95.toFixed(3)} ms per sample`);
}
assert.ok(checksum > 0);
console.log("Times include JS scheduling, solver and listener work. No layout, paint, browser frames or wall-clock playback.");
