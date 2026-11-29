import assert from "node:assert/strict";
import test from "node:test";
import { adjacentReview, collectFiles, readShortcut, shortcutCollision, transferIds, visibleWindow } from "../src/workbench/components/capture-state.ts";

test("capture: shortcuts normalize a chord and reject reserved or navigation keys", () => {
  const key = { key: "K", ctrlKey: true, metaKey: false, altKey: false, shiftKey: false };
  const chord = { key: "k", ctrl: true, meta: false, alt: false, shift: false };
  assert.deepEqual(readShortcut(key), chord);
  assert.equal(shortcutCollision(chord, [{ chord, label: "Search" }]), "Search");
  assert.equal(shortcutCollision({ ...chord, shift: true }, [{ chord, label: "Search" }]), undefined);
  for (const k of ["Shift", "Tab", "Escape"]) assert.equal(readShortcut({ ...key, key: k }), null);
});

test("capture: review navigation jumps between annotated lines in either direction", () => {
  const lines = [
    { id: "one", number: 1, text: "one", review: "First" },
    { id: "two", number: 2, text: "two" },
    { id: "three", number: 3, text: "three", review: "Last" },
  ];
  assert.equal(adjacentReview(lines, null, 1), "one");
  assert.equal(adjacentReview(lines, "one", 1), "three");
  assert.equal(adjacentReview(lines, "three", -1), "one");
  assert.equal(adjacentReview(lines, "three", 1), undefined);
});

test("capture: dropzone accepts real File objects, keeping valid files alongside rejections", () => {
  const rules = { accept: "image/*,.PDF", maxBytes: 4, maxFiles: 2 };
  const cover = new File(["123"], "cover.png", { type: "image/png", lastModified: 1 });
  const duplicate = new File(["123"], "cover.png", { type: "image/png", lastModified: 1 });
  const good = new File(["12"], "guide.PDF");
  const result = collectFiles([cover], [duplicate, new File(["12345"], "large.pdf"),
    new File(["1"], "bad.txt"), good, new File(["1"], "extra.pdf")], rules);
  assert.deepEqual(result.files, [cover, good]);
  assert.deepEqual(result.errors, ["cover.png is already selected.", "large.pdf exceeds the size limit.",
    "bad.txt has an unsupported file type.", "extra.pdf exceeds the file count limit."]);
});

test("capture: a transfer sends and returns a batch in the item order", () => {
  const items = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }];
  const assigned = transferIds(items, ["b"], ["d", "a"], true);
  assert.deepEqual(assigned, ["a", "b", "d"]);
  assert.deepEqual(transferIds(items, assigned, ["a", "d"], false), ["b"]);
});

test("capture: virtual list computes a bounded window at the start, middle, and end", () => {
  const list = { count: 20_000, rowHeight: 36, height: 218, overscan: 3 };
  assert.deepEqual(visibleWindow({ ...list, scrollTop: 0 }), { start: 0, end: 10 });
  assert.deepEqual(visibleWindow({ ...list, scrollTop: 360_000 }), { start: 9_997, end: 10_010 });
  assert.deepEqual(visibleWindow({ ...list, scrollTop: Infinity }), { start: 19_990, end: 20_000 });
  assert.deepEqual(visibleWindow({ ...list, count: 0, scrollTop: 20 }), { start: 0, end: 0 });
});

import { clampNumber, commitTokens, resolveConflicts, scrubDelta, splitBreadcrumb, stepAccess } from "../src/workbench/components/editing-state.ts";

test("editing: breadcrumb keeps its endpoints when intermediate pages move into disclosure", () => {
  assert.deepEqual(splitBreadcrumb(["Home", "A", "B", "Leaf"]), { root: "Home", middle: ["A", "B"], current: "Leaf" });
  assert.deepEqual(splitBreadcrumb(["Home"]), { root: "Home", middle: [], current: undefined });
});

test("editing: token paste trims and deduplicates, and edits replace the intended token", () => {
  const first = commitTokens(["Fieldwork"], " fieldwork, Blue sky;BLUE SKY\tNotes\nReview ", null);
  assert.deepEqual(first, { tokens: ["Fieldwork", "Blue sky", "Notes", "Review"], added: 3 });
  assert.deepEqual(commitTokens(first.tokens, "Sky", 1).tokens, ["Fieldwork", "Sky", "Notes", "Review"]);
  assert.deepEqual(commitTokens(first.tokens, "review", 1), { tokens: first.tokens, added: 0 });
});

test("editing: scrubber applies fine and coarse increments and enforces bounds", () => {
  const fine = scrubDelta(0.5, { altKey: true, shiftKey: false });
  const coarse = scrubDelta(0.5, { altKey: false, shiftKey: true });
  assert.equal(clampNumber(12.5 + fine, -32, 32, 2), 12.55);
  assert.equal(clampNumber(29 + coarse, -32, 32, 2), 32);
  assert.equal(clampNumber(-37, -32, 32, 2), -32);
});

test("editing: step access tracks successful and withdrawn prerequisites", () => {
  const id = { id: "identity", label: "Identity" };
  const submit = { id: "submit", label: "Submit", requires: [id.id] };
  assert.deepEqual(stepAccess(submit, [id, submit], {}), ["Identity"]);
  assert.deepEqual(stepAccess(submit, [id, submit], { identity: { kind: "error", message: "Missing title" } }), ["Identity"]);
  assert.deepEqual(stepAccess(submit, [id, submit], { identity: { kind: "passed" } }), []);
});

test("editing: conflict resolution rejects incomplete or stale choices and applies an exact record", () => {
  const title = { id: "title", label: "Title", local: "Old", incoming: "New" };
  const role = { id: "role", label: "Role", local: "Reader", incoming: "Editor" };
  const choices = new Map([["title", { ...title, side: "incoming" }]]);
  assert.equal(resolveConflicts([title, role], choices), null);
  choices.set("role", { ...role, side: "local" });
  assert.deepEqual(resolveConflicts([title, role], choices), { title: "New", role: "Reader" });
  assert.equal(resolveConflicts([{ ...title, incoming: "Later" }, role], choices), null);
});

import { clipboardValue, jsonChildren, lookupOptions, nextQueuedJob, rememberScroll, restoreScroll,
  selectAvailability, updateJob } from "../src/workbench/components/lookup-state.ts";

test("lookup: an out-of-order or rejected canceled lookup cannot publish results", async () => {
  const previous = new AbortController();
  const slowResult = Promise.withResolvers();
  const slow = lookupOptions((term, signal) => {
    assert.equal(term, "c");
    assert.equal(signal, previous.signal);
    return slowResult.promise;
  }, "c", previous.signal);
  previous.abort();
  const latest = new AbortController();
  const option = { id: "ca", label: "Catalogue" };
  assert.deepEqual(await lookupOptions(async () => [option], "ca", latest.signal), { kind: "ready", options: [option] });
  slowResult.resolve([{ id: "c", label: "Old" }]);
  assert.equal(await slow, null);
  assert.equal(await lookupOptions(async () => { throw new Error("cancelled"); }, "c", previous.signal), null);
  assert.deepEqual(await lookupOptions(async () => { throw new Error("offline"); }, "ca", latest.signal), { kind: "error" });
  assert.deepEqual(await lookupOptions(async () => [], "xyz", latest.signal), { kind: "ready", options: [] });
});

test("lookup: inspector expands nested entries and copies raw strings or valid JSON", () => {
  const text = "  leading spaces\n\tsecond line  ";
  const value = { items: [text, { active: false }], nullable: null };
  assert.deepEqual(jsonChildren(value.items), [["0", text], ["1", { active: false }]]);
  assert.deepEqual(jsonChildren(value.nullable), []);
  assert.equal(clipboardValue(text), text);
  assert.deepEqual(JSON.parse(clipboardValue(value)), value);
});

test("lookup: scroll position is restored independently by key", () => {
  const offsets = new Map();
  assert.equal(restoreScroll(offsets, "drafts"), 0);
  rememberScroll(offsets, "drafts", 186);
  rememberScroll(offsets, "reviews", 59);
  rememberScroll(offsets, "drafts", NaN);
  assert.equal(restoreScroll(offsets, "drafts"), 186);
  assert.equal(restoreScroll(offsets, "reviews"), 59);
  assert.equal(restoreScroll(offsets, "new"), 0);
});

test("lookup: queue pauses pending work, retries failure, and ignores completion after cancel", () => {
  const failed = { id: "index", label: "Index", attempt: 1, phase: "failed", reason: "Read error" };
  const queued = updateJob(failed, { kind: "retry" });
  assert.deepEqual(queued, { id: "index", label: "Index", attempt: 2, phase: "queued" });
  assert.equal(nextQueuedJob([queued], true), undefined);
  assert.deepEqual(nextQueuedJob([queued], false), queued);
  const running = updateJob(queued, { kind: "start" });
  const progress = updateJob(running, { kind: "progress", value: 50 });
  assert.equal(progress.progress, 50);
  assert.equal(nextQueuedJob([progress], false), undefined);
  const cancelled = updateJob(progress, { kind: "cancel" });
  assert.equal(cancelled.phase, "cancelled");
  assert.equal(updateJob(cancelled, { kind: "finish" }), cancelled);
  assert.equal(updateJob(progress, { kind: "finish" }).phase, "complete");
});

test("lookup: availability accepts inclusive backward ranges and rejects disabled gaps", () => {
  const slots = [{ id: "a", label: "09:00" }, { id: "b", label: "09:30" },
    { id: "c", label: "10:00", unavailable: "Reserved." }, { id: "d", label: "10:30" }];
  assert.deepEqual(selectAvailability(slots, "b", "a"), { ok: true, range: { from: "a", through: "b" } });
  assert.deepEqual(selectAvailability(slots, "a", "d"), { ok: false, reason: "10:00 is unavailable. Reserved." });
  assert.deepEqual(selectAvailability(slots, "x", "d"), { ok: false, reason: "Choose two available times." });
});

import { convertMeasurement, filterShortcuts, hotspotPosition, normalizeSource, selectCodeLines, selectionPosition,
  visibleMilestone } from "../src/workbench/components/reference-state.ts";

test("reference: measurement conversion preserves exact decimals and recurring ratios", () => {
  const units = [{ id: "in", label: "Inches", scale: { numerator: 127n, denominator: 5n } },
    { id: "mm", label: "Millimeters", scale: { numerator: 1n, denominator: 1n } }];
  assert.deepEqual(convertMeasurement("1.25 in", "mm", units), { kind: "value", exact: "31.75", unit: "mm" });
  assert.deepEqual(convertMeasurement("-.5in", "mm", units), { kind: "value", exact: "-12.7", unit: "mm" });
  assert.deepEqual(convertMeasurement("1 mm", "in", units), { kind: "value", exact: "5/127", unit: "in" });
  assert.deepEqual(convertMeasurement("0 mm", "in", units), { kind: "value", exact: "0", unit: "in" });
  assert.equal(convertMeasurement("2 kg", "in", units).kind, "invalid");
  assert.equal(convertMeasurement("4..5mm", "in", units).kind, "invalid");
});

test("reference: route rail distinguishes the current milestone from the inspected one", () => {
  const milestones = [{ id: "skipped", label: "Optional", status: "skipped" },
    { id: "missing", label: "Upload", status: "error" }, { id: "waiting", label: "Review", status: "blocked" }];
  assert.equal(visibleMilestone(milestones, null, "missing").status, "error");
  assert.equal(visibleMilestone(milestones, "skipped", "missing").status, "skipped");
  assert.equal(visibleMilestone(milestones, "waiting", "missing").status, "blocked");
  assert.equal(visibleMilestone(milestones, "stale", "missing").status, "error");
});

test("reference: image annotation percentages stay relative to the image at each zoom", () => {
  const pin = hotspotPosition({ x: 0.75, y: 0.25 });
  assert.deepEqual(pin, { left: "75%", top: "25%" });
  assert.equal(240 * parseFloat(pin.left) / 100, 180);
  assert.equal(480 * parseFloat(pin.left) / 100, 360);
  assert.deepEqual(hotspotPosition({ x: -0.1, y: 9 }), { left: "0%", top: "100%" });
});

test("reference: shortcut filtering reads the changed group registry and matches the chord", () => {
  const entry = { id: "next", label: "Next review", keys: ["Alt", "N"] };
  const group = { id: "editing", label: "Editor", entries: [entry] };
  assert.deepEqual(filterShortcuts([group], "editor alt+n"), [group]);
  assert.deepEqual(filterShortcuts([], "editor alt+n"), []);
  assert.deepEqual(filterShortcuts([group], "print"), []);
});

test("reference: code range selects literal source text with normalized line endings", () => {
  const snippet = normalizeSource("first\r\n  what?\r\nthird\r");
  const range = selectCodeLines(snippet, 2, 3);
  assert.deepEqual(range, { start: 6, end: 19 });
  assert.equal(snippet.slice(range.start, range.end), "  what?\nthird");
  assert.deepEqual(selectionPosition(snippet, range.start), { line: 2, column: 1 });
  assert.deepEqual(selectionPosition(snippet, range.end), { line: 3, column: 6 });
  assert.equal(selectCodeLines(snippet, 3, 2), null);
  assert.equal(selectCodeLines(snippet, 1, 9), null);
});
