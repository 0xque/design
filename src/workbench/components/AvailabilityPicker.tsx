import { useId, useRef, useState } from "react";
import { Button } from "../../library/Primitives";
import { selectAvailability, type AvailabilityRange, type AvailabilitySlot } from "./lookup-state";
import "./workbench.css";

export type AvailabilityPickerProps = {
  label: string;
  slots: readonly AvailabilitySlot[];
  value: AvailabilityRange | null;
  onChange: (range: AvailabilityRange | null) => void;
};

export function AvailabilityPicker({ label, slots, value, onChange }: AvailabilityPickerProps) {
  const id = useId();
  const buttons = useRef(new Map<number, HTMLButtonElement>());
  const [anchor, setAnchor] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const [error, setError] = useState("");
  const first = slots.findIndex(slot => slot.id === value?.from);
  const last = slots.findIndex(slot => slot.id === value?.through);
  function choose(slot: AvailabilitySlot) {
    if (slot.unavailable !== undefined) return;
    setError("");
    if (anchor === null) { setAnchor(slot.id); return; }
    const selection = selectAvailability(slots, anchor, slot.id);
    if (!selection.ok) { setError(selection.reason); return; }
    onChange(selection.range);
    setAnchor(null);
  }
  return <section className="wb-control wb-availability" aria-label={label}>
    <div className="wb-toolbar"><strong>{label}</strong>
      <Button size="sm" variant="ghost" disabled={!value && !anchor} onClick={() => {
        setAnchor(null); setError(""); onChange(null); buttons.current.get(Math.min(active, slots.length - 1))?.focus();
      }}>Clear range</Button>
    </div>
    <div role="group" aria-label="Time slots" aria-describedby={id + "-help"} className="wb-slots"
      onKeyDown={event => {
        if (event.key === "Escape" && anchor !== null) {
          event.preventDefault(); event.stopPropagation(); setAnchor(null); setError(""); return;
        }
        const move = { ArrowLeft: active - 1, ArrowUp: active - 1, ArrowRight: active + 1, ArrowDown: active + 1,
          Home: 0, End: slots.length - 1 };
        let target: number;
        switch (event.key) {
          case "ArrowLeft": case "ArrowUp": case "ArrowRight": case "ArrowDown": case "Home": case "End":
            target = Math.max(0, Math.min(slots.length - 1, move[event.key])); break;
          default: return;
        }
        event.preventDefault();
        buttons.current.get(target)?.focus();
      }}>
      {slots.map((slot, index) => {
        const disabled = slot.unavailable !== undefined;
        const chosen = slot.id === anchor || (!disabled && first >= 0 && index >= first && index <= last);
        return <button type="button" key={slot.id} ref={node => {
          if (node) buttons.current.set(index, node); else buttons.current.delete(index);
        }} tabIndex={index === Math.min(active, slots.length - 1) ? 0 : -1} aria-pressed={chosen}
          aria-disabled={disabled} onFocus={() => setActive(index)}
          aria-label={disabled ? `${slot.label}, unavailable: ${slot.unavailable}` : slot.label} onClick={() => choose(slot)}>
          {slot.label}{disabled && <small>Unavailable</small>}
        </button>;
      })}
    </div>
    <small id={id + "-help"} className="wb-muted">Choose a first and last slot. Arrow keys move between times.</small>
    <p role="status" className="wb-feedback" data-error={!!error}>{error ||
      (anchor !== null ? `Start ${slots.find(slot => slot.id === anchor)?.label ?? ""}. Choose the last slot.`
        : first >= 0 && last >= first ? `Selected ${slots[first].label}–${slots[last].label}.` : "")}</p>
  </section>;
}
