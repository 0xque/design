import { useId, useRef, useState } from "react";
import { Button } from "../../library/Primitives";
import { normalizeSource, selectCodeLines, selectionPosition } from "./reference-state";
import "./workbench.css";

export type CodeRange = { start: number; end: number; text: string };
export type CodeRangeSelectorProps = {
  label: string;
  source: string;
  rows?: number;
  onSelectRange?: (range: CodeRange) => void;
};

export function CodeRangeSelector({ label, source, rows = 5, onSelectRange }: CodeRangeSelectorProps) {
  const id = useId();
  const code = useRef<HTMLTextAreaElement>(null);
  const snippet = normalizeSource(source);
  const [first, setFirst] = useState("1");
  const [last, setLast] = useState("1");
  const [error, setError] = useState("");
  const [selection, setSelection] = useState<{ source: string; start: number; end: number } | null>(null);
  const visible = selection?.source === snippet && selection.end > selection.start ? selection : null;
  const lines = snippet.split("\n").length;

  function report(start: number, end: number) {
    if (selection?.source === snippet && start === selection.start && end === selection.end) return;
    setSelection({ source: snippet, start, end });
    onSelectRange?.({ start, end, text: snippet.slice(start, end) });
  }
  const from = visible && selectionPosition(snippet, visible.start);
  const through = visible && selectionPosition(snippet, visible.end);
  return <div className="wb-control wb-code">
    <label htmlFor={id}>{label}</label>
    <textarea id={id} ref={code} value={snippet} readOnly rows={rows} wrap="off" spellCheck={false}
      data-lenis-prevent onSelect={event => report(event.currentTarget.selectionStart, event.currentTarget.selectionEnd)}/>
    <form className="wb-code-form" noValidate onSubmit={event => {
      event.preventDefault();
      const range = selectCodeLines(snippet, Number(first), Number(last));
      const textarea = code.current;
      if (!range || !textarea) { setError(`Use an ordered range between 1 and ${lines}.`); return; }
      setError("");
      textarea.focus({ preventScroll: true });
      textarea.setSelectionRange(range.start, range.end);
      textarea.scrollTop = (Number(first) - 1) * parseFloat(getComputedStyle(textarea).lineHeight);
      textarea.scrollLeft = 0;
      report(range.start, range.end);
    }}>
      <label>First line<input type="number" min={1} max={lines} value={first} onChange={event => { setFirst(event.target.value); setError(""); }}/></label>
      <label>Last line<input type="number" min={1} max={lines} value={last} onChange={event => { setLast(event.target.value); setError(""); }}/></label>
      <Button size="sm" type="submit">Select lines</Button>
    </form>
    <p role="status" className="wb-feedback" data-error={!!error}>{error ||
      (from && through ? `Selected ${from.line}:${from.column}–${through.line}:${through.column}.` : `${lines} lines`)}</p>
  </div>;
}
