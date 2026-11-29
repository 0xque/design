import { useId } from "react";
import { visibleMilestone, type MilestoneStatus, type RouteMilestone } from "./reference-state";
import "./workbench.css";

export type RouteStatusRailProps = {
  label: string;
  milestones: readonly RouteMilestone[];
  current: string | null;
  selected: string | null;
  onSelect: (id: string) => void;
};

const statusLabels: Record<MilestoneStatus, string> = {
  complete: "Complete", running: "In progress", waiting: "Waiting",
  skipped: "Skipped", blocked: "Blocked", error: "Error",
};
const statusMarks: Record<MilestoneStatus, string> = {
  complete: "✓", running: "●", waiting: "·", skipped: "↷", blocked: "−", error: "!",
};

export function RouteStatusRail({ label, milestones, current, selected, onSelect }: RouteStatusRailProps) {
  const id = useId();
  const show = visibleMilestone(milestones, selected, current);
  return <section className="wb-control wb-route" aria-label={label}>
    <strong>{label}</strong>
    <ol>
      {milestones.map(milestone => <li key={milestone.id} data-status={milestone.status}>
        <button type="button" aria-current={milestone.id === current ? "step" : undefined}
          aria-pressed={milestone.id === show?.id} aria-controls={id} onClick={() => onSelect(milestone.id)}>
          <span className="wb-milestone-mark" aria-hidden="true">{statusMarks[milestone.status]}</span>
          <span>{milestone.label}</span>
          <small>{statusLabels[milestone.status]}</small>
        </button>
      </li>)}
    </ol>
    <div id={id} role="status" className="wb-route-detail">
      {show ? <><strong>{show.label}</strong><p>{show.detail}</p></> : <p>No milestones</p>}
    </div>
  </section>;
}
