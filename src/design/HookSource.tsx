import {useEffect, useState} from "react";

export function HookSource({files}: {files: readonly string[]}) {
  const [file, setFile] = useState(files[0]);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState<{file: string; code: string} | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const code = loaded?.file === file ? loaded.code : undefined;

  useEffect(() => {
    if (!open) return;
    const request = new AbortController();
    setError("");
    setStatus("");
    fetch(`/library/${file}`, {signal: request.signal})
      .then(response => {
        if (!response.ok) throw new Error(String(response.status));
        return response.text();
      })
      .then(text => { if (!request.signal.aborted) setLoaded({file, code: text}); })
      .catch(() => { if (!request.signal.aborted) setError("Source preview unavailable. Download the file directly."); });
    return () => request.abort();
  }, [file, open]);

  async function copy() {
    if (code === undefined) return;
    try {
      await navigator.clipboard.writeText(code);
      setStatus("Copied.");
    } catch {
      setStatus("Select the source text to copy it.");
    }
  }

  return <details className="hook-source" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>Example and dependency source</summary>
    <div className="hook-source-bar">
      <label>File <select value={file} onChange={event => setFile(event.currentTarget.value)}>{files.map(path =>
        <option key={path} value={path}>{path}</option>
      )}</select></label>
      <a href={`/library/${file}`} download>Download file</a>
      <button type="button" disabled={code === undefined} onClick={() => void copy()}>Copy source</button>
      <span role="status">{status}</span>
    </div>
    {error ? <p role="status">{error}</p> : code === undefined
      ? (open && <p role="status">Loading source…</p>)
      : <pre tabIndex={0}><code>{code}</code></pre>}
  </details>;
}
