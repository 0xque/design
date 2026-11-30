import {useRef, useState} from "react";
import {useGesture} from "../hooks/useGesture";
import "./examples.css";

const limit = (n: number) => Math.max(0, Math.min(100, n));

export function Plotter() {
  const [point, setPoint] = useState({x: 50, y: 50});
  const start = useRef(point);
  const gesture = useGesture<SVGSVGElement>({
    onStart(_, __, event) {
      event.preventDefault();
      event.currentTarget.focus();
      start.current = point;
    },
    onMove({delta}, _, event) {
      const {width, height} = event.currentTarget.getBoundingClientRect();
      setPoint({x: limit(start.current.x + delta.x / Math.max(1, width) * 100), y: limit(start.current.y + delta.y / Math.max(1, height) * 100)});
    },
    onEnd(_, __, reason) { if (reason !== "release") setPoint(start.current); },
  });
  return <section className="hook-example hook-plotter">
    <svg viewBox="0 0 100 100" role="group" aria-label="Plotter. Drag or use arrow keys." tabIndex={0} {...gesture.bind(undefined)}
      onKeyDown={event => {
        if (event.key === "Escape") { gesture.cancel(); return; }
        const x = event.key === "ArrowLeft" ? -5 : event.key === "ArrowRight" ? 5 : 0;
        const y = event.key === "ArrowUp" ? -5 : event.key === "ArrowDown" ? 5 : 0;
        if (x || y) { event.preventDefault(); setPoint({x: limit(point.x + x), y: limit(point.y + y)}); }
      }}>
      <path d="M0 25H100 M0 50H100 M0 75H100 M25 0V100 M50 0V100 M75 0V100" stroke="currentColor" strokeWidth=".35" opacity=".35"/>
      <path d={`M0 ${point.y}H100 M${point.x} 0V100`} stroke="currentColor" strokeWidth=".3"/>
      <circle cx={point.x} cy={point.y} r="3" fill="var(--demo-accent)"/>
    </svg>
    <output>{Math.round(point.x)} / {Math.round(point.y)}</output>
  </section>;
}

export function Wipe() {
  const [split, setSplit] = useState(50);
  const original = useRef(split);
  const panel = useRef<HTMLDivElement>(null);
  const gesture = useGesture<HTMLDivElement>({
    onStart(_, __, event) {
      event.preventDefault();
      event.currentTarget.focus();
      original.current = split;
    },
    onMove({delta}) {
      setSplit(limit(original.current + delta.x / Math.max(1, panel.current?.clientWidth ?? 1) * 100));
    },
    onEnd(_, __, reason) { if (reason !== "release") setSplit(original.current); },
  });
  return <section className="hook-example hook-wipe">
    <div className="hook-wipe-panel" ref={panel}>
      <div className="hook-wipe-front" style={{clipPath: `inset(0 ${100 - split}% 0 0)`}} aria-hidden="true"/>
      <div role="slider" className="hook-wipe-handle" aria-label="Comparison split" aria-valuemin={0} aria-valuemax={100}
        aria-valuenow={Math.round(split)} tabIndex={0} style={{left: `${split}%`}} {...gesture.bind(undefined)}
        onKeyDown={event => {
          if (event.key === "Escape") gesture.cancel();
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            setSplit(limit(split + (event.key === "ArrowLeft" ? -5 : 5)));
          }
        }}>↔</div>
    </div>
  </section>;
}
