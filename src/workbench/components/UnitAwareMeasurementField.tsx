import { useId } from "react";
import { convertMeasurement, type MeasurementUnit } from "./reference-state";
import "./workbench.css";

export type UnitAwareMeasurementFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  units: readonly MeasurementUnit[];
  target: string;
  onTargetChange: (unit: string) => void;
  placeholder?: string;
};

export function UnitAwareMeasurementField({ label, value, onChange, units, target, onTargetChange,
  placeholder }: UnitAwareMeasurementFieldProps) {
  const id = useId();
  const result = convertMeasurement(value, target, units);
  return <div className="wb-control wb-measure">
    <div className="wb-measure-inputs">
      <label htmlFor={id}>{label}
        <input id={id} value={value} placeholder={placeholder} autoComplete="off" spellCheck={false}
          aria-invalid={result.kind === "invalid"} aria-describedby={id + "-result"}
          onChange={event => onChange(event.target.value)}/>
      </label>
      <label>Convert to
        <select value={target} onChange={event => onTargetChange(event.target.value)}>
          {units.map(unit => <option key={unit.id} value={unit.id}>{unit.label}</option>)}
        </select>
      </label>
    </div>
    <output id={id + "-result"} className="wb-measure-result" data-error={result.kind === "invalid"} role="status">
      {result.kind === "value" ? <><strong>{result.exact}</strong> <span>{result.unit}</span></>
        : result.kind === "invalid" ? result.reason : "Enter an amount and unit."}
    </output>
  </div>;
}
