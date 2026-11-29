import { useId, useState } from "react";
import { Button } from "../../library/Primitives";
import { transferIds } from "./capture-state";
import "./workbench.css";

export type TransferItem = { id: string; label: string };
export type TransferListProps = {
  items: readonly TransferItem[];
  assigned: readonly string[];
  onChange: (assigned: string[]) => void;
  availableLabel?: string;
  assignedLabel?: string;
};

export function TransferList({ items, assigned, onChange, availableLabel = "Available", assignedLabel = "Assigned" }: TransferListProps) {
  const id = useId();
  const [availablePicks, setAvailablePicks] = useState<string[]>([]);
  const [assignedPicks, setAssignedPicks] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const target = new Set(assigned);
  function side(inTarget: boolean) {
    const choices = items.filter(item => target.has(item.id) === inTarget);
    const selected = (inTarget ? assignedPicks : availablePicks).filter(id => choices.some(item => item.id === id));
    const setSelected = inTarget ? setAssignedPicks : setAvailablePicks;
    const label = inTarget ? assignedLabel : availableLabel;
    const selectId = `${id}-${inTarget ? "assigned" : "available"}`;
    function move() {
      if (!selected.length) return;
      onChange(transferIds(items, assigned, selected, !inTarget));
      setSelected([]);
      setStatus(`${selected.length} moved to ${inTarget ? availableLabel : assignedLabel}.`);
    }
    return <div className="wb-transfer-side">
      <label htmlFor={selectId}>{label} <small className="wb-muted">{choices.length}</small></label>
      <select id={selectId} multiple size={5} value={selected} aria-describedby={id + "-help"}
        onChange={event => setSelected(Array.from(event.currentTarget.selectedOptions, option => option.value))}
        onKeyDown={event => {
          if (event.key === "Enter" && selected.length) { event.preventDefault(); move(); }
        }}>
        {choices.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select>
      <Button size="sm" disabled={!selected.length} onClick={move}>{inTarget ? "Remove selected" : "Add selected"}</Button>
    </div>;
  }
  return <div className="wb-control">
    <div className="wb-transfer">{side(false)}{side(true)}</div>
    <small id={id + "-help"} className="wb-muted">Select one or more items. Enter moves them.</small>
    <span role="status" className="wb-feedback">{status}</span>
  </div>;
}
