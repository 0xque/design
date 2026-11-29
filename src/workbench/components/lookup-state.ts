export type LookupOption = { id: string; label: string; detail?: string };
export type LookupLoader = (query: string, signal: AbortSignal) => Promise<readonly LookupOption[]>;
export type LookupResult =
  | { kind: "ready"; options: readonly LookupOption[] }
  | { kind: "error" };

export async function lookupOptions(load: LookupLoader, query: string, signal: AbortSignal): Promise<LookupResult | null> {
  try {
    const options = await load(query, signal);
    return signal.aborted ? null : { kind: "ready", options };
  } catch {
    return signal.aborted ? null : { kind: "error" };
  }
}

export type JsonValue = null | boolean | number | string | readonly JsonValue[] | { readonly [key: string]: JsonValue };
export function jsonChildren(value: JsonValue): [string, JsonValue][] {
  return value !== null && typeof value === "object" ? Object.entries(value) : [];
}
export function clipboardValue(value: JsonValue) {
  return typeof value === "string" ? value : JSON.stringify(value, null, 2);
}

export type ScrollOffsets = Map<string, number>;
export function rememberScroll(offsets: ScrollOffsets, key: string, top: number) {
  if (Number.isFinite(top)) offsets.set(key, Math.max(0, top));
}
export function restoreScroll(offsets: ReadonlyMap<string, number>, key: string) {
  return offsets.get(key) ?? 0;
}

export type JobPhase = "queued" | "running" | "failed" | "complete" | "cancelled";
export type QueueJob = { id: string; label: string; attempt: number } & (
  | { phase: Exclude<JobPhase, "running" | "failed"> }
  | { phase: "running"; progress?: number }
  | { phase: "failed"; reason: string }
);
export type JobAction =
  | { kind: "start" | "cancel" | "retry" | "finish" }
  | { kind: "progress"; value: number }
  | { kind: "fail"; reason: string };

export function updateJob(job: QueueJob, action: JobAction): QueueJob {
  const jobData = { id: job.id, label: job.label, attempt: job.attempt };
  if (action.kind === "start" && job.phase === "queued") return { ...jobData, phase: "running", progress: 0 };
  if (action.kind === "retry" && job.phase === "failed") return { ...jobData, phase: "queued", attempt: job.attempt + 1 };
  if (action.kind === "cancel" && (job.phase === "queued" || job.phase === "running")) return { ...jobData, phase: "cancelled" };
  if (job.phase === "running") {
    if (action.kind === "finish") return { ...jobData, phase: "complete" };
    if (action.kind === "fail") return { ...jobData, phase: "failed", reason: action.reason };
    if (action.kind === "progress") return { ...job, progress: Math.max(job.progress ?? 0, Math.min(100, action.value)) };
  }
  return job;
}
export function nextQueuedJob(jobs: readonly QueueJob[], paused: boolean) {
  return paused || jobs.some(job => job.phase === "running") ? undefined : jobs.find(job => job.phase === "queued");
}

export type AvailabilitySlot = { id: string; label: string; unavailable?: string };
export type AvailabilityRange = { from: string; through: string };
export function selectAvailability(slots: readonly AvailabilitySlot[], anchor: string, target: string) {
  const start = slots.findIndex(slot => slot.id === anchor);
  const end = slots.findIndex(slot => slot.id === target);
  if (start === -1 || end === -1) return { ok: false, reason: "Choose two available times." } satisfies { ok: false; reason: string };
  const selection = slots.slice(Math.min(start, end), Math.max(start, end) + 1);
  const unavailable = selection.find(slot => slot.unavailable !== undefined);
  if (unavailable) return { ok: false, reason: `${unavailable.label} is unavailable. ${unavailable.unavailable}` } satisfies { ok: false; reason: string };
  return { ok: true, range: { from: selection[0].id, through: selection[selection.length - 1].id } } satisfies { ok: true; range: AvailabilityRange };
}
