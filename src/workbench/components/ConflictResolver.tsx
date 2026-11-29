import { useId, useRef, useState } from "react";
import { Button } from "../../library/Primitives";
import { currentChoice, resolveConflicts, type ConflictChoice, type ConflictField } from "./editing-state";
import "./workbench.css";

export type ConflictResolverProps = {
  label: string;
  fields: readonly ConflictField[];
  onApply: (record: Record<string, string>) => void;
};

const sides = ["local", "incoming"] satisfies readonly ("local" | "incoming")[];

export function ConflictResolver({ label, fields, onApply }: ConflictResolverProps) {
  const uid = useId();
  const summary = useRef<HTMLElement>(null);
  const [choices, setChoices] = useState<ReadonlyMap<string, ConflictChoice>>(new Map());
  const resolved = resolveConflicts(fields, choices);
  const remaining = fields.filter(field => !currentChoice(field, choices.get(field.id))).length;
  return <section className="wb-control wb-conflict" aria-label={label} ref={summary} tabIndex={-1}>
    <div className="wb-toolbar"><strong>{label}</strong>
      <small className="wb-muted" role="status">{fields.length ? `${remaining} unresolved` : "No remaining conflicts"}</small>
    </div>
    {fields.map((field, index) => <fieldset key={field.id}>
      <legend>{field.label}</legend>
      <div className="wb-conflict-options">{sides.map(side => <label key={side}>
        <span><input type="radio" name={`${uid}-${index}`} checked={currentChoice(field, choices.get(field.id)) === side}
          onChange={() => setChoices(previous => new Map(previous).set(field.id, { side, local: field.local, incoming: field.incoming }))}/>
        {side === "local" ? "Local" : "Incoming"}</span>
        <code>{field[side] === "" ? "(empty)" : field[side]}</code>
      </label>)}</div>
    </fieldset>)}
    {fields.length > 0 && <Button variant="primary" disabled={!resolved} onClick={() => {
      if (resolved) {
        summary.current?.focus({ preventScroll: true });
        onApply(resolved);
        setChoices(new Map());
      }
    }}>Apply choices</Button>}
  </section>;
}
