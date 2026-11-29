import { useId, useRef } from "react";
import { Button } from "../../library/Primitives";
import { adjacentReview, type ReviewLine } from "./capture-state";
import "./workbench.css";

export type ChangeGutterProps = {
  label: string;
  lines: readonly ReviewLine[];
  selected: string | null;
  onSelect: (id: string) => void;
};

export function ChangeGutter({ label, lines, selected, onSelect }: ChangeGutterProps) {
  const id = useId();
  const anchors = useRef(new Map<string, HTMLButtonElement>());
  const previous = adjacentReview(lines, selected, -1);
  const next = adjacentReview(lines, selected, 1);
  function jump(key: string | undefined) {
    if (key === undefined) return;
    onSelect(key);
    anchors.current.get(key)?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }
  return <section className="wb-control wb-review" aria-label={label}>
    <div className="wb-toolbar">
      <code>{label}</code>
      <div className="wb-actions">
        <Button size="sm" aria-disabled={previous === undefined} onClick={() => jump(previous)}>Previous</Button>
        <Button size="sm" aria-disabled={next === undefined} onClick={() => jump(next)}>Next</Button>
      </div>
    </div>
    <ol className="wb-review-lines" aria-label="Source lines">
      {lines.map((line, index) => {
        const open = line.id === selected;
        const noteId = `${id}-note-${index}`;
        return <li key={line.id} data-selected={open}>
          <div className="wb-review-line">
            {line.review !== undefined ? <button className="wb-line-anchor" type="button"
              ref={node => { if (node) anchors.current.set(line.id, node); else anchors.current.delete(line.id); }}
              aria-label={`Review line ${line.number}`} aria-expanded={open}
              aria-controls={open ? noteId : undefined} onClick={() => onSelect(line.id)}>{line.number}<span aria-hidden="true">+</span></button>
              : <span className="wb-line-number">{line.number}</span>}
            <code>{line.text}</code>
          </div>
          {open && line.review !== undefined && <p id={noteId} className="wb-review-note">{line.review}</p>}
        </li>;
      })}
    </ol>
    <span className="wb-sr" role="status">{lines.find(line => line.id === selected)?.review}</span>
  </section>;
}
