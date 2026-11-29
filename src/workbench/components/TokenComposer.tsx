import { useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "../../library/Primitives";
import { commitTokens } from "./editing-state";
import "./workbench.css";

export type TokenComposerProps = {
  label: string;
  tokens: readonly string[];
  onChange: (tokens: string[]) => void;
  placeholder?: string;
};

export function TokenComposer({ label, tokens, onChange, placeholder }: TokenComposerProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  useLayoutEffect(() => {
    if (editing !== null) { input.current?.focus(); input.current?.select(); }
  }, [editing]);
  function reset() { setDraft(""); setEditing(null); }
  function commit(text: string) {
    if (!text.trim()) return;
    const result = commitTokens(tokens, text, editing);
    if (!result.added) { setMessage("Those tokens are already present or empty."); return; }
    onChange(result.tokens);
    setMessage(editing === null ? `Added ${result.added}.` : "Token updated.");
    reset();
    input.current?.focus();
  }
  return <div className="wb-control wb-token">
    <label htmlFor={id}>{editing === null ? label : `Edit ${tokens[editing] ?? "token"}`}</label>
    {tokens.length > 0 && <ul className="wb-token-list" aria-label={label}>
      {tokens.map((token, index) => <li key={token} data-editing={editing === index}>
        <button type="button" aria-label={`Edit ${token}`} onClick={() => {
          setEditing(index); setDraft(token); setMessage("");
        }}>{token}</button>
        <button type="button" aria-label={`Remove ${token}`} onClick={() => {
          onChange(tokens.filter((_, at) => at !== index));
          if (editing !== null) {
            if (editing === index) reset();
            else if (index < editing) setEditing(editing - 1);
          }
          setMessage(`Removed ${token}.`);
          input.current?.focus();
        }}>×</button>
      </li>)}
    </ul>}
    <div className="wb-entry">
      <input ref={input} id={id} value={draft} placeholder={placeholder} autoComplete="off"
        aria-describedby={id + "-help"} onChange={event => { setDraft(event.target.value); setMessage(""); }}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Enter" || event.key === "," || event.key === ";") {
            if (event.key === "Enter" || draft.trim()) { event.preventDefault(); commit(draft); }
          } else if (event.key === "Escape" && (editing !== null || draft)) {
            event.preventDefault(); event.stopPropagation(); reset(); setMessage("Edit canceled.");
          }
        }}
        onPaste={event => {
          const text = event.clipboardData.getData("text/plain");
          if (!/[,;\r\n\t]/.test(text)) return;
          event.preventDefault();
          const start = event.currentTarget.selectionStart ?? draft.length;
          const end = event.currentTarget.selectionEnd ?? start;
          commit(draft.slice(0, start) + text + draft.slice(end));
        }}/>
      <Button disabled={!draft.trim()} onClick={() => commit(draft)}>{editing === null ? "Add" : "Save"}</Button>
    </div>
    <small id={id + "-help"} className="wb-muted">Separate pasted labels with commas, tabs, or newlines.</small>
    <div role="status" className="wb-feedback">{message}</div>
  </div>;
}
