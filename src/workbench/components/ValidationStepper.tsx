import { useId, type ReactNode } from "react";
import { Button } from "../../library/Primitives";
import { stepAccess, type StepOutcome, type ValidationStep } from "./editing-state";
import "./workbench.css";

export type ValidationStepperProps = {
  label: string;
  steps: readonly ValidationStep[];
  current: string;
  outcomes: Readonly<Record<string, StepOutcome | undefined>>;
  onVisit: (id: string) => void;
  onValidate: (id: string) => void;
  renderStep: (step: ValidationStep) => ReactNode;
};

export function ValidationStepper({ label, steps, current, outcomes, onVisit, onValidate, renderStep }: ValidationStepperProps) {
  const uid = useId();
  const step = steps.find(item => item.id === current);
  const unmet = step ? stepAccess(step, steps, outcomes) : [];
  const outcome = step ? outcomes[step.id] : undefined;
  return <section className="wb-control wb-stepper" aria-label={label}>
    <ol aria-label="Validation steps">
      {steps.map((item, index) => {
        const needs = stepAccess(item, steps, outcomes);
        const result = outcomes[item.id];
        const detail = needs.length ? `Requires ${needs.join(", ")}`
          : result?.kind === "passed" ? "Passed" : result?.kind === "error" ? "Needs a fix" : "Pending";
        return <li key={item.id}>
          <button type="button" aria-current={item.id === current ? "step" : undefined}
            aria-disabled={needs.length > 0} aria-describedby={`${uid}-${index}`}
            onClick={() => { if (!needs.length) onVisit(item.id); }}>
            <span className="wb-step-index" aria-hidden="true">{result?.kind === "passed" && !needs.length ? "✓" : index + 1}</span>
            <span>{item.label}</span>
          </button>
          <small id={`${uid}-${index}`} className="wb-muted">{detail}</small>
        </li>;
      })}
    </ol>
    {step && <div className="wb-step-detail">
      <strong>{step.label}</strong>
      {unmet.length ? <p className="wb-muted">Complete {unmet.join(", ")} first.</p> : <>
        {renderStep(step)}
        <div className="wb-actions"><Button onClick={() => onValidate(step.id)}>Validate step</Button>
          <span role="status" className="wb-feedback" data-error={outcome?.kind === "error"}>
            {outcome?.kind === "passed" ? "Validation passed." : outcome?.message}
          </span>
        </div>
      </>}
    </div>}
  </section>;
}
