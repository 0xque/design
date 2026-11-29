import { useEffect, useState } from "react";
import { Button } from "../library/Primitives";
import { AsyncCombobox } from "./components/AsyncCombobox";
import { KeyValueInspector } from "./components/KeyValueInspector";
import { ScrollRestorationRegion } from "./components/ScrollRestorationRegion";
import { JobQueueControls } from "./components/JobQueueControls";
import { AvailabilityPicker } from "./components/AvailabilityPicker";
import { nextQueuedJob, updateJob, type AvailabilityRange, type JobAction, type LookupLoader, type LookupOption, type QueueJob } from "./components/lookup-state";

const catalogue = [
  { id: "asset", label: "Asset manifest", detail: "Build" },
  { id: "archive", label: "Archive log", detail: "Sessions" },
  { id: "signal", label: "Signal map", detail: "Hardware" },
  { id: "routing", label: "Routing note", detail: "Hardware" },
  { id: "fonts", label: "Font inventory", detail: "Design" },
];
const loadCatalogue: LookupLoader = (query, signal) => new Promise((resolve, reject) => {
  const timer = setTimeout(() => {
    signal.removeEventListener("abort", abort);
    if (query.toLowerCase() === "error") reject(new Error("Catalogue unavailable"));
    else resolve(catalogue.filter(item => item.label.toLowerCase().includes(query.toLowerCase())));
  }, query.length === 1 ? 750 : 350);
  function abort() { clearTimeout(timer); reject(signal.reason); }
  if (signal.aborted) abort();
  else signal.addEventListener("abort", abort, { once: true });
});

export function AsyncComboDemo() {
  const [value, setValue] = useState<LookupOption | null>(null);
  const [online, setOnline] = useState(true);
  return <div className="wb-control wb-demo-stack">
    <AsyncCombobox label="Find a catalogue record" value={value} load={loadCatalogue} onSelect={setValue} online={online}/>
    <label className="wb-check"><input type="checkbox" checked={!online} onChange={event => setOnline(!event.target.checked)}/> Simulate offline</label>
    {value && <p role="status" className="wb-feedback">Selected {value.label}</p>}
  </div>;
}

const payload = { id: "rec_184", state: "ready", options: { archived: false, note: "  Review first\nKeep this line." },
  tags: ["fieldwork", "audio"], checksum: null };
export function InspectorDemo() {
  return <KeyValueInspector label="Record payload" value={payload}/>;
}

const streams = [
  { id: "drafts", label: "Drafts", records: Array.from({ length: 36 }, (_, i) => `Draft ${String(i + 1).padStart(2, "0")}`) },
  { id: "reviews", label: "Reviews", records: Array.from({ length: 36 }, (_, i) => `Review ${String(i + 1).padStart(2, "0")}`) },
];

export function ScrollDemo() {
  const [stream, setStream] = useState(streams[0]);
  return <div className="wb-control wb-demo-stack">
    <div className="wb-actions" role="group" aria-label="Record streams">
      {streams.map(item => <Button key={item.id} size="sm" aria-pressed={item.id === stream.id} onClick={() => setStream(item)}>{item.label}</Button>)}
    </div>
    <ScrollRestorationRegion regionKey={stream.id} label={`${stream.label} history`} height={148}>
      <ul className="wb-rows">{stream.records.map((name, index) => <li key={name}><span>{name}</span><small className="wb-muted">#{238 + index}</small></li>)}</ul>
    </ScrollRestorationRegion>
    <p className="wb-muted">Scroll each stream, then switch back to its saved position.</p>
  </div>;
}

const initialJobs: QueueJob[] = [
  { id: "index", label: "Build index", attempt: 1, phase: "failed", reason: "Temporary read error" },
  { id: "wave", label: "Render waveform", attempt: 1, phase: "queued" },
  { id: "manifest", label: "Write manifest", attempt: 1, phase: "queued" },
];

export function QueueDemo() {
  const [jobs, setJobs] = useState(initialJobs);
  const [paused, setPaused] = useState(true);
  const next = nextQueuedJob(jobs, paused)?.id;
  const running = jobs.find(job => job.phase === "running");
  const runningId = running?.id;
  const attempt = running?.attempt;
  function update(id: string, action: JobAction, attempt?: number) {
    setJobs(current => current.map(job => job.id === id && (attempt === undefined || job.attempt === attempt) ? updateJob(job, action) : job));
  }
  useEffect(() => { if (next) update(next, { kind: "start" }); }, [next]);
  useEffect(() => {
    if (!runningId || attempt === undefined) return;
    let progress = 0;
    const timer = setInterval(() => {
      progress += 25;
      if (progress >= 100) {
        clearInterval(timer);
        update(runningId, { kind: "finish" }, attempt);
      } else update(runningId, { kind: "progress", value: progress }, attempt);
    }, 375);
    return () => clearInterval(timer);
  }, [runningId, attempt]);
  return <div className="wb-control wb-demo-stack">
    <JobQueueControls label="Local export" jobs={jobs} paused={paused} onPauseChange={setPaused}
      onRetry={id => update(id, { kind: "retry" })} onCancel={id => update(id, { kind: "cancel" })}/>
    <p className="wb-muted">Pausing holds queued jobs. Running jobs finish unless canceled.</p>
    <Button size="sm" variant="ghost" onClick={() => { setPaused(true); setJobs(initialJobs); }}>Reset export queue</Button>
  </div>;
}

const slots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"].map((label, index) => ({
  id: label, label, unavailable: index === 2 ? "Room is reserved." : index === 6 ? "Room is closed for setup." : undefined,
}));
export function AvailabilityDemo() {
  const [value, setValue] = useState<AvailabilityRange | null>(null);
  return <AvailabilityPicker label="Studio A · Tuesday" slots={slots} value={value} onChange={setValue}/>;
}
