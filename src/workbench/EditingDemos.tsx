import { useState } from "react";
import { Button, TextField } from "../library/Primitives";
import { BreadcrumbOverflow } from "./components/BreadcrumbOverflow";
import { TokenComposer } from "./components/TokenComposer";
import { NumberScrubber } from "./components/NumberScrubber";
import { ValidationStepper } from "./components/ValidationStepper";
import { ConflictResolver } from "./components/ConflictResolver";
import type { StepOutcome, ValidationStep } from "./components/editing-state";

const folders = ["Workspace", "Field notes", "Interviews", "Transcripts", "June session"].map(label => ({ id: label, label }));
export function BreadcrumbDemo() {
  const [path, setPath] = useState(folders);
  return <div className="wb-control">
    <BreadcrumbOverflow path={path} onNavigate={item => setPath(folders.slice(0, folders.indexOf(item) + 1))}/>
    {path.length !== folders.length && <Button className="wb-reset" size="sm" variant="ghost" onClick={() => setPath(folders)}>Return to June session</Button>}
  </div>;
}

export function TokenDemo() {
  const [tokens, setTokens] = useState(["Fieldwork", "Open questions"]);
  return <TokenComposer label="Research labels" tokens={tokens} onChange={setTokens} placeholder="Add a label"/>;
}

export function ScrubberDemo() {
  const [value, setValue] = useState(12.5);
  return <NumberScrubber label="Baseline offset" value={value} onChange={setValue} min={-32} max={32} step={0.5} unit="px"/>;
}

const steps: readonly ValidationStep[] = [
  { id: "name", label: "Identify" },
  { id: "license", label: "Usage rights", requires: ["name"] },
  { id: "release", label: "Release", requires: ["name", "license"] },
];

export function StepperDemo() {
  const [current, setCurrent] = useState("name");
  const [outcomes, setOutcomes] = useState<Record<string, StepOutcome | undefined>>({});
  const [name, setName] = useState("");
  const [license, setLicense] = useState(false);
  function validate(id: string) {
    const message = id === "name" && name.trim().length < 3 ? "Enter at least three characters."
      : id === "license" && !license ? "Confirm usage rights to continue." : undefined;
    setOutcomes(previous => ({ ...previous, [id]: message ? { kind: "error", message } : { kind: "passed" } }));
  }
  return <ValidationStepper label="Release checklist" steps={steps} current={current} outcomes={outcomes} onVisit={setCurrent}
    onValidate={validate} renderStep={step => {
      if (step.id === "name") return <TextField label="Collection name" value={name}
        onChange={event => { setName(event.target.value); setOutcomes({}); }}/>;
      if (step.id === "license") return <label className="wb-check"><input type="checkbox" checked={license}
        onChange={event => { setLicense(event.target.checked); setOutcomes(previous => previous.name ? { name: previous.name } : {}); }}/> Usage rights confirmed</label>;
      return <p>Ready to release <strong>{name}</strong>.</p>;
    }}/>;
}

const versionFields = [
  { id: "title", label: "Title", local: "Field recordings", incoming: "Studio recordings" },
  { id: "visibility", label: "Visibility", local: "Private", incoming: "Team" },
];

export function ConflictDemo() {
  const [saved, setSaved] = useState<Record<string, string> | null>(null);
  return <>
    <ConflictResolver label="Resolve draft changes" fields={saved ? [] : versionFields} onApply={setSaved}/>
    {saved && <div className="wb-control wb-merged">
      <p role="status"><strong>Applied</strong> · {saved.title} · {saved.visibility}</p>
      <Button size="sm" variant="ghost" onClick={() => setSaved(null)}>Reset draft conflict</Button>
    </div>}
  </>;
}
