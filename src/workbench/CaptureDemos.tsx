import { useState } from "react";
import { ShortcutRecorder } from "./components/ShortcutRecorder";
import { ChangeGutter } from "./components/ChangeGutter";
import { FileDropzone } from "./components/FileDropzone";
import { TransferList } from "./components/TransferList";
import { VirtualList } from "./components/VirtualList";
import type { ReviewLine, Shortcut } from "./components/capture-state";

export function ShortcutDemo() {
  const [shortcut, setShortcut] = useState<Shortcut | null>(null);
  return <ShortcutRecorder label="Toggle outline" value={shortcut} onChange={setShortcut}
    reserved={[{ label: "Search", chord: { key: "k", ctrl: true, meta: false, alt: false, shift: false } }]}/>;
}

const excerpt: readonly ReviewLine[] = [
  { id: "load", number: 27, text: "export function loadDraft(id) {" },
  { id: "path", number: 28, text: "  const path = draftPath(id)", review: "Use the workspace ID to distinguish drafts with the same name." },
  { id: "entry", number: 29, text: "  const entry = cache.get(path)" },
  { id: "return", number: 30, text: "  return entry ?? readDraft(path)", review: "Keep the empty draft cached so reopening it has the same result." },
  { id: "end", number: 31, text: "}" },
];

export function ChangeGutterDemo() {
  const [selected, setSelected] = useState<string | null>("path");
  return <ChangeGutter label="drafts.ts" lines={excerpt} selected={selected} onSelect={setSelected}/>;
}

export function DropzoneDemo() {
  const [files, setFiles] = useState<File[]>([]);
  return <FileDropzone label="Attach reference files" description="PNG or PDF. Up to three files, 2 MB each."
    files={files} onChange={setFiles} accept=".png,.pdf" maxBytes={2_000_000} maxFiles={3}/>;
}

const reviewers = [
  { id: "mai", label: "Mai Petrov" }, { id: "ren", label: "Ren Tanaka" },
  { id: "ivo", label: "Ivo Mendes" }, { id: "ada", label: "Ada Ng" },
  { id: "eli", label: "Eli Fischer" }, { id: "leila", label: "Leila Rao" },
];

export function TransferDemo() {
  const [assigned, setAssigned] = useState<string[]>(["ren"]);
  return <TransferList items={reviewers} assigned={assigned} onChange={setAssigned}
    availableLabel="Reviewers" assignedLabel="Assigned"/>;
}

const archive = Array.from({ length: 20_000 }, (_, index) => {
  const serial = String(index + 1).padStart(5, "0");
  return { id: serial, name: `Session ${serial}`, kind: index % 3 === 0 ? "Review" : "Draft" };
});

export function VirtualListDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  return <>
    <VirtualList label="Session archive" items={archive} getId={item => item.id} selected={selected} onSelect={setSelected}
      renderItem={item => <><span>{item.name}</span><small className="wb-muted">{item.kind}</small></>}/>
    <p role="status" className="wb-feedback">{selected ? `Selected session ${selected}` : "Select a session to inspect its record."}</p>
  </>;
}
