import { useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "../../library/Primitives";
import { hotspotPosition } from "./reference-state";
import "./workbench.css";

export type ImageAnnotation = { id: string; x: number; y: number; label: string; note: string };
export type HotspotImageAnnotationsProps = {
  label: string;
  image: { src: string; alt: string; width: number; height: number };
  notes: readonly ImageAnnotation[];
  selected: string | null;
  onSelect: (id: string) => void;
};

export function HotspotImageAnnotations({ label, image, notes, selected, onSelect }: HotspotImageAnnotationsProps) {
  const id = useId();
  const viewport = useRef<HTMLDivElement>(null);
  const markers = useRef(new Map<string, HTMLButtonElement>());
  const [zoom, setZoom] = useState(1);
  const note = notes.find(item => item.id === selected);
  useLayoutEffect(() => {
    const container = viewport.current;
    const marker = selected === null ? undefined : markers.current.get(selected);
    if (!container || !marker) return;
    const view = container.getBoundingClientRect();
    const anchor = marker.getBoundingClientRect();
    if (anchor.left < view.left + 10 || anchor.right > view.left + container.clientWidth - 10) {
      container.scrollLeft += anchor.left - view.left - (container.clientWidth - anchor.width) / 2;
    }
    if (anchor.top < view.top + 10 || anchor.bottom > view.top + container.clientHeight - 10) {
      container.scrollTop += anchor.top - view.top - (container.clientHeight - anchor.height) / 2;
    }
  }, [selected, zoom]);

  return <section className="wb-control wb-hotspot" aria-label={label}>
    <div className="wb-toolbar">
      <strong>{label}</strong>
      <div className="wb-actions" role="group" aria-label="Image zoom">
        <Button size="sm" aria-label="Zoom out" disabled={zoom === 1} onClick={() => setZoom(current => Math.max(1, current - 0.5))}>−</Button>
        <output aria-label="Zoom level" className="wb-muted">{zoom * 100}%</output>
        <Button size="sm" aria-label="Zoom in" disabled={zoom === 3} onClick={() => setZoom(current => Math.min(3, current + 0.5))}>+</Button>
      </div>
    </div>
    <div className="wb-image-scroll" ref={viewport} tabIndex={0} role="region" aria-label="Scrollable annotated image" data-lenis-prevent>
      <div className="wb-image-scale" style={{ width: `${zoom * 100}%` }}>
        <img {...image}/>
        {notes.map((item, index) => <button key={item.id} type="button" className="wb-image-pin"
          ref={node => { if (node) markers.current.set(item.id, node); else markers.current.delete(item.id); }}
          style={hotspotPosition(item)} aria-label={`Annotation ${index + 1}: ${item.label}`}
          aria-pressed={item.id === selected} aria-controls={id} onClick={() => onSelect(item.id)}>{index + 1}</button>)}
      </div>
    </div>
    {notes.length > 0 && <div className="wb-actions" role="group" aria-label="Image annotations">
      {notes.map(item => <Button key={item.id} size="sm" variant="ghost" aria-pressed={item.id === selected}
        aria-controls={id} onClick={() => onSelect(item.id)}>{item.label}</Button>)}
    </div>}
    <div role="status" id={id} className="wb-image-note">{note ? note.note : "Select an annotation."}</div>
  </section>;
}
