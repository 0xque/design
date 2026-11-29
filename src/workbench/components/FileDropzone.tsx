import { useId, useRef, useState, type ReactNode } from "react";
import { Button } from "../../library/Primitives";
import { collectFiles, type FileRules } from "./capture-state";
import "./workbench.css";

export type FileDropzoneProps = FileRules & {
  label: string;
  description?: string;
  files: readonly File[];
  onChange: (files: File[]) => void;
  renderActions?: (addFiles: (files: Iterable<File>) => void) => ReactNode;
};

export function FileDropzone({ label, description, files, onChange, accept, maxBytes, maxFiles, renderActions }: FileDropzoneProps) {
  const id = useId();
  const picker = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  function add(incoming: Iterable<File>) {
    const result = collectFiles(files, incoming, { accept, maxBytes, maxFiles });
    setErrors(result.errors);
    if (result.files.length !== files.length) onChange(result.files);
  }
  function isFileDrag(event: React.DragEvent) {
    return event.dataTransfer.types.includes("Files");
  }
  return <section className="wb-control wb-files" aria-label={label}>
    <div className="wb-drop" data-dragging={dragging}
      onDragEnter={event => { if (isFileDrag(event)) { event.preventDefault(); dragDepth.current++; setDragging(true); } }}
      onDragLeave={() => { dragDepth.current = Math.max(0, dragDepth.current - 1); if (!dragDepth.current) setDragging(false); }}
      onDragOver={event => { if (isFileDrag(event)) { event.preventDefault(); event.dataTransfer.dropEffect = "copy"; } }}
      onDrop={event => {
        if (!isFileDrag(event)) return;
        event.preventDefault();
        dragDepth.current = 0;
        setDragging(false);
        add(event.dataTransfer.files);
      }}>
      <strong>{label}</strong>
      {description && <small id={id} className="wb-muted">{description}</small>}
      <input ref={picker} type="file" hidden aria-label={label} accept={accept} multiple={maxFiles !== 1}
        onChange={event => {
          if (event.currentTarget.files?.length) add(event.currentTarget.files);
          event.currentTarget.value = "";
        }}/>
      <Button id={id + "-choose"} aria-describedby={description ? id : undefined} onClick={() => picker.current?.click()}>Choose files</Button>
    </div>
    {renderActions?.(add)}
    {files.length > 0 && <ul className="wb-rows" aria-label="Selected files">
      {files.map((file, index) => <li key={`${file.name}-${file.lastModified}-${file.size}-${file.type}`}>
        <span><b>{file.name}</b> <small className="wb-muted">{file.size} B</small></span>
        <Button size="sm" variant="ghost" aria-label={`Remove ${file.name}`} onClick={() => {
          setErrors([]); onChange(files.filter((_, at) => at !== index));
          document.getElementById(id + "-choose")?.focus({ preventScroll: true });
        }}>Remove</Button>
      </li>)}
    </ul>}
    <div role="status" className="wb-feedback" data-error={errors.length > 0}>
      {errors.length ? errors.join(" ") : files.length ? `${files.length} selected.` : ""}
    </div>
  </section>;
}
