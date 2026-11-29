import { useId, useRef, useState } from "react";
import { Button } from "../../library/Primitives";
import { filterShortcuts, type ShortcutGroup } from "./reference-state";
import "./workbench.css";

export type InPageShortcutsOverlayProps = {
  groups: readonly ShortcutGroup[];
  label?: string;
  triggerLabel?: string;
};

export function InPageShortcutsOverlay({ groups, label = "Keyboard shortcuts", triggerLabel = "View shortcuts" }: InPageShortcutsOverlayProps) {
  const id = useId();
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const results = filterShortcuts(groups, query);
  const count = results.reduce((total, group) => total + group.entries.length, 0);
  return <div className="wb-control">
    <button type="button" className="q-button" data-variant="secondary" data-size="md" ref={trigger} aria-haspopup="dialog" onClick={() => {
      setQuery(""); dialog.current?.showModal(); input.current?.focus();
    }}>{triggerLabel}</button>
    <dialog className="wb-shortcuts-dialog" ref={dialog} aria-labelledby={id}
      onKeyDown={event => {
        // Search inputs consume Escape to clear themselves. The modal owns
        // Escape so it consistently dismisses from any focused control.
        if (event.key === "Escape" && !event.nativeEvent.isComposing) {
          event.preventDefault();
          event.stopPropagation();
          event.currentTarget.close();
        }
      }}
      onClose={() => trigger.current?.focus()}>
      <div className="wb-toolbar"><h2 id={id}>{label}</h2><Button size="sm" variant="ghost" onClick={() => dialog.current?.close()}>Close</Button></div>
      <label className="wb-shortcuts-search">Search shortcuts
        <input ref={input} type="search" value={query} onChange={event => setQuery(event.target.value)}/>
      </label>
      <div role="status" className="wb-feedback">{count === 0 ? "No matching shortcuts." : `${count} ${count === 1 ? "shortcut" : "shortcuts"}`}</div>
      <div className="wb-shortcuts-groups" data-lenis-prevent>
        {results.map(group => <section key={group.id} aria-label={group.label}>
          <h3>{group.label}</h3>
          <dl>{group.entries.map(entry => <div key={entry.id}>
            <dt>{entry.label}{entry.description && <small className="wb-muted">{entry.description}</small>}</dt>
            <dd className="wb-keys">{entry.keys.map((key, index) => <kbd key={index}>{key}</kbd>)}</dd>
          </div>)}</dl>
        </section>)}
      </div>
    </dialog>
  </div>;
}
