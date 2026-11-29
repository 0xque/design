import { useState } from "react";
import { UnitAwareMeasurementField } from "./components/UnitAwareMeasurementField";
import { RouteStatusRail } from "./components/RouteStatusRail";
import { HotspotImageAnnotations } from "./components/HotspotImageAnnotations";
import { InPageShortcutsOverlay } from "./components/InPageShortcutsOverlay";
import { CodeRangeSelector } from "./components/CodeRangeSelector";
import type { MeasurementUnit, RouteMilestone, ShortcutGroup } from "./components/reference-state";

const lengthUnits: readonly MeasurementUnit[] = [
  { id: "mm", label: "Millimeters", scale: { numerator: 1n, denominator: 1n } },
  { id: "cm", label: "Centimeters", scale: { numerator: 10n, denominator: 1n } },
  { id: "in", label: "Inches", scale: { numerator: 127n, denominator: 5n } },
  { id: "pt", label: "Points", scale: { numerator: 127n, denominator: 360n } },
];
export function MeasurementDemo() {
  const [value, setValue] = useState("1.25 in");
  const [target, setTarget] = useState("mm");
  return <UnitAwareMeasurementField label="Printed width" value={value} onChange={setValue}
    units={lengthUnits} target={target} onTargetChange={setTarget} placeholder="e.g. 32 mm"/>;
}

const milestones: readonly RouteMilestone[] = [
  { id: "intake", label: "Intake", status: "complete", detail: "The master recording and consent forms arrived." },
  { id: "restoration", label: "Noise restoration", status: "skipped", detail: "The source audio passed the noise check." },
  { id: "transcript", label: "Transcription", status: "error", detail: "Speaker timing is missing from the transcript." },
  { id: "review", label: "Editorial review", status: "blocked", detail: "Requires a transcript with speaker timing." },
  { id: "release", label: "Release", status: "waiting", detail: "Editorial approval is required before release." },
];
export function RouteDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  return <RouteStatusRail label="Recording route" milestones={milestones} current="transcript"
    selected={selected} onSelect={setSelected}/>;
}

const annotations = [
  { id: "wordmark", x: 0.426, y: 0.501, label: "Wordmark", note: "The period takes its color from the Offset plate." },
  { id: "offset", x: 0.822, y: 0.567, label: "Offset", note: "The lower square overlaps the edge of the open corner." },
  { id: "guide", x: 0.739, y: 0.703, label: "Guide point", note: "This point marks the lower drafting guide." },
];
const artwork = { src: "/share/querencia-design-v1.png", alt: "Querencia Design wordmark and Offset mark on a drafting grid", width: 1200, height: 630 };
export function ImageAnnotationDemo() {
  const [selected, setSelected] = useState<string | null>("offset");
  return <HotspotImageAnnotations label="Offset artwork review" image={artwork} notes={annotations}
    selected={selected} onSelect={setSelected}/>;
}

const navigation: ShortcutGroup = { id: "navigation", label: "Navigation", entries: [
  { id: "archive-end", label: "Jump to the last session", keys: ["End"], description: "Session archive" },
  { id: "close", label: "Close the active dialog", keys: ["Esc"] },
] };
const editor: ShortcutGroup = { id: "editor", label: "Editor", entries: [
  { id: "save-token", label: "Save a label", keys: ["Enter"], description: "Token Composer" },
  { id: "fine-adjust", label: "Increase by a fine step", keys: ["Alt", "Right"], description: "Number Scrubber" },
] };
export function ShortcutOverlayDemo() {
  const [editorOpen, setEditorOpen] = useState(false);
  return <div className="wb-control wb-demo-stack">
    <label className="wb-check"><input type="checkbox" checked={editorOpen} onChange={event => setEditorOpen(event.target.checked)}/> Include editor bindings</label>
    <InPageShortcutsOverlay groups={editorOpen ? [navigation, editor] : [navigation]}/>
  </div>;
}

const sample = [
  "export function excerpt(lines, start, end) {",
  "  const startIndex = start - 1",
  "  const selected = lines.slice(startIndex, end)",
  '  return selected.join("\\n")',
  "}",
].join("\n");
export function CodeRangeDemo() {
  return <CodeRangeSelector label="excerpt.js" source={sample}/>;
}
