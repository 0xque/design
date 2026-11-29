export function splitBreadcrumb<T>(path: readonly T[]) {
  return { root: path[0], middle: path.slice(1, -1), current: path.length > 1 ? path.at(-1) : undefined };
}

export function commitTokens(current: readonly string[], source: string, editing: number | null) {
  const entries = source.split(/[,;\r\n\t]+/).map(item => item.trim()).filter(Boolean);
  const identity = (item: string) => item.normalize("NFKC").toLowerCase();
  const found = new Set(current.filter((_, index) => index !== editing).map(identity));
  const added = entries.filter(item => {
    const key = identity(item);
    if (found.has(key)) return false;
    found.add(key);
    return true;
  });
  if (!added.length) return { tokens: [...current], added: 0 };
  const at = editing ?? current.length;
  return { tokens: [...current.slice(0, at), ...added, ...current.slice(at + (editing === null ? 0 : 1))],
    added: added.length };
}

export function scrubDelta(step: number, modifiers: { shiftKey: boolean; altKey: boolean }) {
  return step * (modifiers.altKey ? 0.1 : modifiers.shiftKey ? 10 : 1);
}

export function clampNumber(value: number, min: number, max: number, precision: number) {
  return Math.min(max, Math.max(min, Number(value.toFixed(precision))));
}

export type StepOutcome = { kind: "passed" } | { kind: "error"; message: string };
export type ValidationStep = { id: string; label: string; requires?: readonly string[] };
export function stepAccess(step: ValidationStep, steps: readonly ValidationStep[],
  outcomes: Readonly<Record<string, StepOutcome | undefined>>) {
  const unmet = (step.requires ?? []).filter(id => outcomes[id]?.kind !== "passed");
  return unmet.map(id => steps.find(item => item.id === id)?.label ?? id);
}

export type ConflictField = { id: string; label: string; local: string; incoming: string };
export type ConflictSide = "local" | "incoming";
export type ConflictChoice = { side: ConflictSide; local: string; incoming: string };
export function currentChoice(field: ConflictField, choice: ConflictChoice | undefined): ConflictSide | undefined {
  return choice?.local === field.local && choice.incoming === field.incoming ? choice.side : undefined;
}
export function resolveConflicts(fields: readonly ConflictField[], choices: ReadonlyMap<string, ConflictChoice>) {
  const result: [string, string][] = [];
  for (const field of fields) {
    const side = currentChoice(field, choices.get(field.id));
    if (!side) return null;
    result.push([field.id, field[side]]);
  }
  return Object.fromEntries(result);
}
