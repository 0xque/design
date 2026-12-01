import {useLayoutEffect, useRef, useState} from "react";
import {useSpring} from "../hooks/useSpring";
import "./examples.css";

export function Pendulum({reducedMotion}: {reducedMotion?: boolean}) {
  const needle = useRef<SVGLineElement>(null);
  const spring = useSpring(-35, {spring: {stiffness: 125, damping: 13, mass: 1}, reducedMotion});
  useLayoutEffect(() => spring.subscribe(({position}) => {
    needle.current?.setAttribute("transform", `rotate(${position} 100 82)`);
  }), [spring]);

  return <section className="hook-example hook-pendulum">
    <svg viewBox="0 0 200 105" aria-label="Oscillating gauge">
      <path d="M35 82 a65 65 0 0 1 130 0" fill="none" stroke="currentColor" strokeDasharray="2 5"/>
      <line ref={needle} x1="100" x2="100" y1="82" y2="24" transform="rotate(-35 100 82)" stroke="var(--demo-accent)" strokeWidth="3"/>
      <circle cx="100" cy="82" r="5" fill="currentColor"/>
    </svg>
    <div className="hook-example-controls">
      <button type="button" onClick={() => spring.animateTo(-35)}>Left stop</button>
      <button type="button" onClick={() => spring.animateTo(35)}>Right stop</button>
    </div>
  </section>;
}

export function Dimmer({reducedMotion}: {reducedMotion?: boolean}) {
  const light = useRef<HTMLDivElement>(null);
  const spring = useSpring(0, {reducedMotion});
  const [on, setOn] = useState(false);
  useLayoutEffect(() => spring.subscribe(({position}) => {
    if (light.current) light.current.style.opacity = String(position);
  }), [spring]);

  return <section className="hook-example hook-dimmer">
    <div className="hook-dimmer-pane" aria-hidden="true"><div ref={light} style={{opacity: 0}}/></div>
    <button type="button" aria-pressed={on} onClick={() => {
      setOn(!on);
      spring.animateTo(on ? 0 : 1);
    }}>Desk light</button>
  </section>;
}
