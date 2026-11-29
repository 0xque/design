import { Button } from "../../library/Primitives";
import type { JobPhase, QueueJob } from "./lookup-state";
import "./workbench.css";

export type JobQueueControlsProps = {
  label: string;
  paused: boolean;
  jobs: readonly QueueJob[];
  onPauseChange: (paused: boolean) => void;
  onRetry: (id: string) => void;
  onCancel: (id: string) => void;
};

const labels: Record<JobPhase, string> = {
  queued: "Queued", running: "Running", failed: "Failed", complete: "Complete", cancelled: "Canceled",
};

export function JobQueueControls({ label, paused, jobs, onPauseChange, onRetry, onCancel }: JobQueueControlsProps) {
  return <section className="wb-control wb-job-queue" aria-label={label}>
    <div className="wb-toolbar">
      <div><strong>{label}</strong><div role="status" className="wb-muted">{paused ? "Queue paused" : "Queue active"}</div></div>
      <Button onClick={() => onPauseChange(!paused)}>{paused ? "Resume queue" : "Pause queue"}</Button>
    </div>
    {jobs.length ? <ul className="wb-rows" aria-label="Jobs">{jobs.map(job => <li key={job.id}>
      <div className="wb-job-info">
        <b>{job.label}</b>
        <small className="wb-muted" data-phase={job.phase} role="status">{labels[job.phase]}
          {job.phase === "failed" ? ` · ${job.reason}` : job.attempt > 1 ? ` · Attempt ${job.attempt}` : ""}</small>
        {job.phase === "running" && <progress aria-label={`Progress for ${job.label}`} max={100} value={job.progress}/>}
      </div>
      {job.phase === "failed" && <Button size="sm" aria-label={`Retry ${job.label}`} onClick={() => onRetry(job.id)}>Retry</Button>}
      {(job.phase === "queued" || job.phase === "running") && <Button size="sm" variant="ghost"
        aria-label={`Cancel ${job.label}`} onClick={() => onCancel(job.id)}>Cancel</Button>}
    </li>)}</ul> : <p className="wb-muted">No jobs</p>}
  </section>;
}
