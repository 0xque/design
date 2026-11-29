import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { Button } from "../../library/Primitives";
import { lookupOptions, type LookupLoader, type LookupOption, type LookupResult } from "./lookup-state";
import "./workbench.css";

export type AsyncComboboxProps = {
  label: string;
  load: LookupLoader;
  value: LookupOption | null;
  onSelect: (value: LookupOption | null) => void;
  online?: boolean;
  minLength?: number;
};

function subscribeOnline(listener: () => void) {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}
const browserOnline = () => navigator.onLine;
const serverOnline = () => true;

export function AsyncCombobox({ label, load, value, onSelect, online, minLength = 1 }: AsyncComboboxProps) {
  const id = useId();
  const connection = useSyncExternalStore(subscribeOnline, browserOnline, serverOnline);
  const connected = online ?? connection;
  const [draft, setDraft] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [version, setVersion] = useState(0);
  const [response, setResponse] = useState<{ term: string; version: number; loader: LookupLoader; result: LookupResult } | null>(null);
  const term = draft?.trim() ?? "";
  const ready = open && connected && draft !== null && term.length >= minLength;
  const result = ready && response?.term === term && response.version === version && response.loader === load ? response.result : null;
  const options = result?.kind === "ready" ? result.options : [];
  const selected = options[active];
  const expanded = open && options.length > 0;
  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    void lookupOptions(load, term, controller.signal).then(result => {
      if (!controller.signal.aborted && result) setResponse({ term, version, loader: load, result });
    });
    return () => controller.abort();
  }, [load, ready, term, version]);

  function close() { setOpen(false); setActive(-1); }
  function pick(option: LookupOption) { onSelect(option); setDraft(null); close(); }

  const status = !open ? "" : !connected ? "Offline. Reconnect to search."
    : !ready ? `Type ${minLength === 1 ? "to search." : `at least ${minLength} characters.`}`
    : !result ? "Loading results…" : result.kind === "error" ? "Could not load results."
    : !options.length ? "No results." : `${options.length} ${options.length === 1 ? "result" : "results"}.`;

  return <div className="wb-control wb-async" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) { setDraft(null); close(); }
  }}>
    <label htmlFor={id}>{label}</label>
    <div className="wb-entry">
      <input id={id} role="combobox" aria-autocomplete="list" autoComplete="off" spellCheck={false}
        aria-expanded={expanded} aria-controls={expanded ? id + "-options" : undefined}
        aria-activedescendant={selected ? `${id}-option-${active}` : undefined}
        aria-describedby={id + "-status"} value={draft ?? value?.label ?? ""}
        onFocus={() => setOpen(true)}
        onChange={event => {
          setDraft(event.target.value); setActive(-1); setOpen(true);
          if (event.target.value.trim() !== term) setVersion(previous => previous + 1);
        }}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Escape" && open) {
            event.preventDefault(); event.stopPropagation(); setDraft(null); close();
          } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
            if (!options.length) return;
            const index = event.key === "ArrowDown" ? (active + 1) % options.length
              : (active < 0 ? options.length - 1 : (active - 1 + options.length) % options.length);
            setActive(index);
            document.getElementById(`${id}-option-${index}`)?.scrollIntoView({ block: "nearest", behavior: "instant" });
          } else if (event.key === "Enter" && selected) { event.preventDefault(); pick(selected); }
        }}/>
      {value && <Button size="sm" variant="ghost" onClick={() => {
        onSelect(null); setDraft(null); document.getElementById(id)?.focus();
      }}>Clear selection</Button>}
    </div>
    {expanded && <ul id={id + "-options"} role="listbox" aria-label={label} className="wb-results" data-lenis-prevent>
      {options.map((option, index) => <li id={`${id}-option-${index}`} key={option.id} role="option"
        aria-selected={index === active} onMouseDown={event => event.preventDefault()} onClick={() => pick(option)}>
        <span>{option.label}</span>{option.detail && <small className="wb-muted">{option.detail}</small>}
      </li>)}
    </ul>}
    <div id={id + "-status"} role="status" className="wb-feedback">{status}</div>
    {open && result?.kind === "error" && <Button size="sm" onClick={() => {
      document.getElementById(id)?.focus(); setVersion(previous => previous + 1);
    }}>Retry lookup</Button>}
  </div>;
}
