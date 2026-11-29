import { useRef, useState } from "react";
import { Button } from "../../library/Primitives";
import { clipboardValue, jsonChildren, type JsonValue } from "./lookup-state";
import "./workbench.css";

export type KeyValueInspectorProps = {
  label: string;
  value: JsonValue;
};

function ValueNode({ name, value, path, onCopy }: {
  name: string; value: JsonValue; path: string; onCopy: (path: string, value: JsonValue) => void;
}) {
  const nested = value !== null && typeof value === "object";
  const children = jsonChildren(value);
  const copy = <Button size="sm" variant="ghost" aria-label={`Copy ${path}`} onClick={() => onCopy(path, value)}>Copy</Button>;
  return <li>{nested ? <div className="wb-inspector-branch">
    <details>
      <summary><code>{name}</code> <small className="wb-muted">{Array.isArray(value) ? `[${children.length}]` : `{${children.length}}`}</small></summary>
      {children.length > 0 && <ul>{children.map(([key, child]) => <ValueNode key={key} name={key}
        value={child} path={Array.isArray(value) ? `${path}[${key}]` : `${path}[${JSON.stringify(key)}]`} onCopy={onCopy}/>)}</ul>}
    </details>
    {copy}
  </div> : <div className="wb-inspector-leaf"><code>{name}</code><code className="wb-json-value">{JSON.stringify(value)}</code>{copy}</div>}</li>;
}

export function KeyValueInspector({ label, value }: KeyValueInspectorProps) {
  const [status, setStatus] = useState("");
  const latest = useRef(0);
  async function copy(path: string, node: JsonValue) {
    const request = ++latest.current;
    let message: string;
    try { await navigator.clipboard.writeText(clipboardValue(node)); message = `Copied ${path}.`; }
    catch { message = "Clipboard access failed."; }
    if (request === latest.current) setStatus(message);
  }
  const nested = value !== null && typeof value === "object";
  const children = jsonChildren(value);
  return <section className="wb-control wb-inspector" aria-label={label}>
    <div className="wb-toolbar"><strong>{label}</strong>
      {nested && <Button size="sm" variant="ghost" onClick={() => void copy(label, value)}>Copy payload</Button>}
    </div>
    <ul className="wb-inspector-root">{nested && children.length
      ? children.map(([key, child]) => <ValueNode key={key} name={key} value={child} path={key} onCopy={copy}/>)
      : <ValueNode name={label} value={value} path={label} onCopy={copy}/>}</ul>
    <div role="status" className="wb-feedback">{status}</div>
  </section>;
}
