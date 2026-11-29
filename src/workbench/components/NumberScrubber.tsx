import { useId, useRef, useState } from "react";
import { clampNumber, scrubDelta } from "./editing-state";
import "./workbench.css";

export type NumberScrubberProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  precision?: number;
  unit?: string;
};

export function NumberScrubber({ label, value, onChange, min, max, step = 1, precision = 2, unit }: NumberScrubberProps) {
  const id = useId();
  const drag = useRef<{ id: number; x: number; value: number } | null>(null);
  const [active, setActive] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const places = Number.isFinite(precision) ? Math.max(0, Math.min(20, Math.trunc(precision))) : 2;
  const commit = (next: number) => onChange(clampNumber(next, min, max, places));
  const native = (text: string) => {
    if (text.trim() && Number.isFinite(Number(text))) commit(Number(text));
    setDraft(null);
  };
  return <div className="wb-control wb-number">
    <div className="wb-toolbar">
      <label htmlFor={id}>{label}</label>
      <small className="wb-muted">{min}–{max}{unit ? ` ${unit}` : ""}</small>
    </div>
    <div className="wb-number-entry">
      <div className="wb-scrubber" role="slider" tabIndex={0} aria-label={`Scrub ${label}`}
        aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}
        aria-valuetext={unit ? `${value} ${unit}` : undefined} aria-describedby={id + "-help"} data-dragging={active}
        onPointerDown={event => {
          if (event.button !== 0 || !event.isPrimary) return;
          event.currentTarget.focus({ preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, x: event.clientX, value };
          setActive(true);
        }}
        onPointerMove={event => {
          const gesture = drag.current;
          if (!gesture || gesture.id !== event.pointerId) return;
          const ticks = Math.trunc((event.clientX - gesture.x) / 6);
          if (!ticks) return;
          gesture.x += ticks * 6;
          gesture.value = clampNumber(gesture.value + ticks * scrubDelta(step, event), min, max, places);
          onChange(gesture.value);
        }}
        onLostPointerCapture={() => { drag.current = null; setActive(false); }}
        onKeyDown={event => {
          let next: number;
          if (event.key === "Home") next = min;
          else if (event.key === "End") next = max;
          else if (event.key === "ArrowRight" || event.key === "ArrowUp") next = value + scrubDelta(step, event);
          else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = value - scrubDelta(step, event);
          else return;
          event.preventDefault();
          commit(next);
        }}><span aria-hidden="true">↔</span> Drag</div>
      <input type="number" inputMode="decimal" id={id} value={draft ?? value} min={min} max={max} step={step}
        aria-describedby={id + "-help"} onChange={event => setDraft(event.target.value)}
        onBlur={event => { if (draft !== null) native(event.currentTarget.value); }}
        onKeyDown={event => {
          if (event.key === "Enter") { event.preventDefault(); native(event.currentTarget.value); }
          if (event.key === "Escape" && draft !== null) { event.preventDefault(); event.stopPropagation(); setDraft(null); }
        }}/>
      {unit && <span className="wb-muted">{unit}</span>}
    </div>
    <small id={id + "-help"} className="wb-muted">Drag or use arrow keys. Alt for finer steps, Shift for larger steps.</small>
  </div>;
}
