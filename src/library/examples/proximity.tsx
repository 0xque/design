import {useState} from "react";
import {useProximity} from "../hooks/useProximity";
import "./examples.css";

const ticks = [0, 1, 2, 3, 4];

export function SignalBars({reducedMotion}: {reducedMotion?: boolean}) {
  const [focal, setFocal] = useState<number | null>(null);
  const {weights} = useProximity(ticks, focal, {radius: 3});
  return <section className="hook-example hook-bars">
    <div className="hook-bars-plot" aria-hidden="true">
      {ticks.map(index => <i key={index} style={{height: `${15 + weights[index] * 82}%`, transition: reducedMotion ? "none" : undefined}}/>)}
    </div>
    <div className="hook-example-controls" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocal(null); }}
      onPointerLeave={() => setFocal(null)}>
      {ticks.map(index => <button key={index} type="button" aria-label={`Band ${index + 1}`} onFocus={() => setFocal(index)}
        onPointerMove={event => { if (event.pointerType !== "touch") setFocal(index); }} onClick={() => setFocal(index)}>{index + 1}</button>)}
    </div>
  </section>;
}

const centers = [0, 24, 48, 72, 96];
const markers = ["A", "B", "C", "D", "E"];

export function TypeFinder() {
  const [focal, setFocal] = useState(48);
  const {weights, nearest} = useProximity(centers, focal, {radius: 44, spread: .5});
  return <section className="hook-example hook-type">
    <div className="hook-type-letters" aria-hidden="true">{markers.map((letter, index) =>
      <span key={letter} style={{opacity: .3 + .7 * weights[index], fontWeight: Math.round(350 + 450 * weights[index])}}>{letter}</span>
    )}</div>
    <label>Find a letter <input type="range" min="0" max="96" value={focal} onChange={event => setFocal(event.currentTarget.valueAsNumber)}
      aria-valuetext={markers[nearest]}/></label>
  </section>;
}
