type Ratio = { numerator: bigint; denominator: bigint };
export type MeasurementUnit = { id: string; label: string; scale: Ratio };

function gcd(a: bigint, b: bigint): bigint {
  let left = a < 0n ? -a : a;
  let right = b;
  while (right > 0n) [left, right] = [right, left % right];
  return left;
}

function formatExact(numerator: bigint, denominator: bigint) {
  const factor = gcd(numerator, denominator);
  const n = numerator / factor;
  const d = denominator / factor;
  let remainder = d;
  for (const prime of [2n, 5n]) {
    while (remainder % prime === 0n) remainder /= prime;
  }
  if (remainder !== 1n) return `${n}/${d}`;
  const absolute = n < 0n ? -n : n;
  let digits = absolute % d;
  let fraction = "";
  while (digits > 0n) {
    digits *= 10n;
    fraction += String(digits / d);
    digits %= d;
  }
  return `${n < 0n ? "-" : ""}${absolute / d}${fraction ? "." + fraction : ""}`;
}

export function convertMeasurement(text: string, targetId: string, units: readonly MeasurementUnit[]):
  { kind: "empty" } | { kind: "invalid"; reason: string } | { kind: "value"; exact: string; unit: string } {
  if (!text.trim()) return { kind: "empty" };
  const parts = /^([+-]?)(\d{0,24})(?:\.(\d{0,24}))?\s*([a-zµ°%]+)$/i.exec(text.trim());
  if (!parts || (!parts[2] && !parts[3])) return { kind: "invalid", reason: "Enter a decimal amount and its unit." };
  const [, sign, whole, fraction = "", typedUnit] = parts;
  const source = units.find(unit => unit.id.toLowerCase() === typedUnit.toLowerCase());
  const target = units.find(unit => unit.id === targetId);
  if (!source) return { kind: "invalid", reason: `Unknown unit: ${typedUnit}.` };
  if (!target || [source.scale.numerator, source.scale.denominator, target.scale.numerator, target.scale.denominator].some(number => number <= 0n)) {
    return { kind: "invalid", reason: "Conversion unavailable." };
  }
  const amount = BigInt(whole + fraction) * (sign === "-" ? -1n : 1n);
  const numerator = amount * source.scale.numerator * target.scale.denominator;
  const denominator = 10n ** BigInt(fraction.length) * source.scale.denominator * target.scale.numerator;
  return { kind: "value", exact: formatExact(numerator, denominator), unit: target.id };
}

export type MilestoneStatus = "complete" | "running" | "waiting" | "blocked" | "skipped" | "error";
export type RouteMilestone = { id: string; label: string; status: MilestoneStatus; detail: string };

export function visibleMilestone(items: readonly RouteMilestone[], selected: string | null, current: string | null) {
  return items.find(item => item.id === selected) ?? items.find(item => item.id === current) ?? items[0];
}

export function hotspotPosition(point: { x: number; y: number }) {
  const percent = (value: number) => `${(Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0) * 100}%`;
  return { left: percent(point.x), top: percent(point.y) };
}

export type ShortcutEntry = { id: string; label: string; keys: readonly string[]; description?: string };
export type ShortcutGroup = { id: string; label: string; entries: readonly ShortcutEntry[] };
export function filterShortcuts(groups: readonly ShortcutGroup[], query: string) {
  const words = query.toLowerCase().split(/[\s+]+/).filter(Boolean);
  return groups.map(group => ({
    ...group, entries: group.entries.filter(entry => {
      const label = [group.label, entry.label, entry.description ?? "", ...entry.keys].join(" ").toLowerCase();
      return words.every(word => label.includes(word));
    }),
  })).filter(group => group.entries.length);
}

export function normalizeSource(source: string) { return source.replace(/\r\n?/g, "\n"); }

export function selectCodeLines(source: string, first: number, last: number) {
  if (!Number.isInteger(first) || !Number.isInteger(last) || first < 1 || first > last) return null;
  const lines = source.split("\n");
  if (last > lines.length) return null;
  let start = 0;
  for (let index = 0; index < first - 1; index++) start += lines[index].length + 1;
  const length = lines.slice(first - 1, last).join("\n").length;
  return { start, end: start + length };
}

export function selectionPosition(source: string, index: number) {
  const prefix = source.slice(0, index);
  return { line: prefix.split("\n").length, column: index - prefix.lastIndexOf("\n") };
}
