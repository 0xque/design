import {useLayoutEffect, useRef, useState} from "react";
import {useSharedLayout} from "../hooks/useSharedLayout";
import "./examples.css";

export function Dispatch({reducedMotion}: {reducedMotion?: boolean}) {
  const [sent, setSent] = useState(false);
  const packet = useRef<HTMLDivElement>(null);
  const layout = useSharedLayout({
    elements: () => packet.current ? [["packet", packet.current]] : [],
    scale: true, reducedMotion,
  });
  useLayoutEffect(() => { layout.play(); }, [sent]);
  const contents = <div className="hook-packet" ref={packet}>Field notes</div>;
  return <section className="hook-example hook-dispatch">
    <div className="hook-dispatch-lanes">
      <div><span>Draft</span>{!sent && contents}</div>
      <div><span>Outbox</span>{sent && contents}</div>
    </div>
    <button type="button" onClick={() => { layout.capture(); setSent(!sent); }}>{sent ? "Return to draft" : "Dispatch notes"}</button>
  </section>;
}

const articles = ["Design brief", "Material studies", "Production notes"];

export function IndexLayout({reducedMotion}: {reducedMotion?: boolean}) {
  const root = useRef<HTMLUListElement>(null);
  const [grid, setGrid] = useState(false);
  const layout = useSharedLayout({
    elements: () => Array.from(root.current?.children ?? []).flatMap(node =>
      node instanceof HTMLElement && node.dataset.entry ? [[node.dataset.entry, node] as const] : []),
    reducedMotion,
  });
  useLayoutEffect(() => { layout.play(); }, [grid]);
  return <section className="hook-example hook-index">
    <ul ref={root} data-grid={grid}>{articles.map(article => <li key={article} data-entry={article}>{article}</li>)}</ul>
    <button type="button" aria-pressed={grid} onClick={() => { layout.capture(); setGrid(!grid); }}>Tile index</button>
  </section>;
}
