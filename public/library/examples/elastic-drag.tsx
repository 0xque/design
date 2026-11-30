import {useLayoutEffect, useRef, useState} from "react";
import {useElasticDrag} from "../hooks/useElasticDrag";
import "./examples.css";

function snap(value: number) {
  return value < 25 ? 0 : value < 75 ? 50 : 100;
}

export function Shuttle({reducedMotion}: {reducedMotion?: boolean}) {
  const [value, setValue] = useState(0);
  const handle = useRef<HTMLDivElement>(null);
  const {spring, bind, held, cancel} = useElasticDrag<HTMLDivElement>({
    target: value, bounds: [0, 100], unitsPerPixel: .65, reducedMotion,
    resolveTarget: ({projected}) => snap(projected),
    onTargetChange: setValue,
    onPress: event => { event.preventDefault(); event.currentTarget.focus(); },
  });
  useLayoutEffect(() => spring.subscribe(({position}) => {
    if (handle.current) handle.current.style.left = `${position}%`;
  }), [spring]);
  return <section className="hook-example hook-shuttle">
    <div className="hook-shuttle-track">
      <div ref={handle} className="hook-shuttle-handle" role="slider" aria-label="Shuttle position" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} tabIndex={0} data-held={held}
        {...bind} onKeyDown={event => {
          if (event.key === "Escape") cancel();
          const next = {ArrowLeft: snap(value - 50), ArrowRight: snap(value + 50), Home: 0, End: 100}[event.key];
          if (next !== undefined) { event.preventDefault(); setValue(next); }
        }}>↔</div>
    </div>
    <output>{value}%</output>
  </section>;
}

export function Lift({reducedMotion}: {reducedMotion?: boolean}) {
  const [value, setValue] = useState(0);
  const lift = useRef<HTMLButtonElement>(null);
  const {spring, bind, cancel} = useElasticDrag<HTMLButtonElement>({
    target: value, bounds: [0, 100], axis: "y", unitsPerPixel: -1, resistance: .32, reducedMotion,
    resolveTarget: ({projected, sample}) => sample.maxDelta.y < 3 ? 100 - value : snap(projected),
    onTargetChange: setValue,
  });
  useLayoutEffect(() => spring.subscribe(({position}) => {
    if (lift.current) lift.current.style.bottom = `${position}px`;
  }), [spring]);
  return <section className="hook-example hook-lift">
    <div className="hook-lift-shaft">
      <button ref={lift} type="button" {...bind} aria-label="Move lift"
        onClick={event => { if (event.detail === 0) setValue(value === 100 ? 0 : 100); }}
        onKeyDown={event => {
          if (event.key === "Escape") cancel();
          if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault();
            setValue(snap(value + (event.key === "ArrowUp" ? 50 : -50)));
          }
        }}>↕</button>
    </div>
    <output>Level {value / 50 + 1}</output>
  </section>;
}
