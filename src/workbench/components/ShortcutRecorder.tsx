import { useId, useState } from "react";
import { Button } from "../../library/Primitives";
import { readShortcut, shortcutCollision, shortcutParts, type Shortcut } from "./capture-state";
import "./workbench.css";

export type ShortcutRecorderProps = {
  label: string;
  value: Shortcut | null;
  onChange: (shortcut: Shortcut | null) => void;
  reserved?: readonly { chord: Shortcut; label: string }[];
};

export function ShortcutRecorder({ label, value, onChange, reserved = [] }: ShortcutRecorderProps) {
  const description = useId();
  const [recording, setRecording] = useState(false);
  const [message, setMessage] = useState("");
  return <div className="wb-control wb-shortcut">
    <div className="wb-toolbar">
      <span>{label}</span>
      <span className="wb-keys">{value ? shortcutParts(value).map(part => <kbd key={part}>{part}</kbd>) : "Unassigned"}</span>
    </div>
    <div className="wb-actions">
      <Button aria-label={`Record shortcut for ${label}`} aria-pressed={recording} aria-describedby={description}
        onClick={() => { setRecording(!recording); setMessage(""); }}
        onBlur={() => setRecording(false)}
        onKeyDown={event => {
          if (!recording || event.nativeEvent.isComposing) return;
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            setRecording(false);
            setMessage("Recording canceled.");
            return;
          }
          const chord = readShortcut(event);
          if (!chord) return;
          event.preventDefault();
          event.stopPropagation();
          if (event.repeat) return;
          const collision = shortcutCollision(chord, reserved);
          if (collision) setMessage(`Already assigned to ${collision}.`);
          else { onChange(chord); setRecording(false); setMessage("Shortcut saved."); }
        }}>{recording ? "Press a chord" : "Record shortcut"}</Button>
      <Button variant="ghost" disabled={!value} onClick={() => { onChange(null); setMessage("Shortcut cleared."); }}>Clear</Button>
    </div>
    <small id={description} className="wb-muted">Focus Record shortcut to capture keys. Esc cancels.</small>
    <div role="status" className="wb-feedback">{message}</div>
  </div>;
}
