import { useCallback, useRef, useState } from "react";
import { Button } from "../library/Primitives";
import { FileDropzone } from "../workbench/components/FileDropzone";
import { AsyncCombobox } from "../workbench/components/AsyncCombobox";
import type { LookupLoader, LookupOption } from "../workbench/components/lookup-state";

const referenceImage = (name = "layout-reference.png") => new File(
  [Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aA9sAAAAASUVORK5CYII="), character => character.charCodeAt(0))],
  name, { type: "image/png", lastModified: 0 },
);

export function PublicDropzoneDemo() {
  const [files, setFiles] = useState(() => [referenceImage()]);
  return <FileDropzone
    label="Reference files" description="Drop PNG or PDF files here. Up to three files, 2 MB each."
    files={files} onChange={setFiles} accept=".png,.pdf" maxBytes={2_000_000} maxFiles={3}
    renderActions={addFiles => <div className="wb-actions" role="group" aria-label="Example files">
      <Button size="sm" variant="ghost" onClick={() => addFiles([referenceImage("detail-reference.png")])}>Add example PNG</Button>
      <Button size="sm" variant="ghost" onClick={() => addFiles([new File(
        ["Unformatted reference"], "notes.txt", { type: "text/plain", lastModified: 0 },
      )])}>Try a blocked file</Button>
    </div>}
  />;
}

const catalogue: readonly LookupOption[] = [
  { id: "archive", label: "Archive log", detail: "Sessions" },
  { id: "asset", label: "Asset manifest", detail: "Build" },
  { id: "fonts", label: "Font inventory", detail: "Design" },
  { id: "routing", label: "Routing note", detail: "Hardware" },
  { id: "signal", label: "Signal map", detail: "Hardware" },
];

export function PublicAsyncComboDemo() {
  const [value, setValue] = useState<LookupOption | null>(catalogue[2]);
  const [online, setOnline] = useState(true);
  const [willFail, setWillFail] = useState(false);
  const failNext = useRef(false);
  const load = useCallback<LookupLoader>((query, signal) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abort);
      if (failNext.current) {
        failNext.current = false;
        setWillFail(false);
        reject(new Error("Simulated request failure"));
      } else {
        const term = query.toLowerCase();
        resolve(catalogue.filter(item => item.label.toLowerCase().includes(term)));
      }
    }, 600);
    function abort() { clearTimeout(timer); reject(signal.reason); }
    if (signal.aborted) abort();
    else signal.addEventListener("abort", abort, { once: true });
  }), []);

  return <div className="wb-control wb-demo-stack">
    <AsyncCombobox label="Find a catalogue record" value={value} load={load} onSelect={setValue} online={online}/>
    <p className="wb-muted">Type “ar” for matching records. Searches use local demo data.</p>
    <div className="wb-actions" role="group" aria-label="Simulate connection states">
      <label className="wb-check"><input type="checkbox" checked={!online} onChange={event => setOnline(!event.target.checked)}/> Simulate offline</label>
      <Button size="sm" variant="ghost" aria-pressed={willFail} disabled={!online} onClick={() => {
        failNext.current = !willFail; setWillFail(!willFail);
      }}>Fail next search</Button>
    </div>
    <p role="status" className="wb-feedback">{!online ? "Demo is offline." : willFail ? "The next search will fail once." : value ? `Selected: ${value.detail} / ${value.label}` : "No record selected."}</p>
  </div>;
}
