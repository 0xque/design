import {useLayoutEffect, useRef} from "react";
import {useMotionTimeline} from "../hooks/useMotionTimeline";
import "./examples.css";

export function Scanner({reducedMotion}: {reducedMotion?: boolean}) {
  const timeline = useMotionTimeline(0, {reducedMotion});
  const beam = useRef<SVGLineElement>(null);
  useLayoutEffect(() => timeline.subscribe(({progress}) => {
    const x = String(8 + progress * 144);
    beam.current?.setAttribute("x1", x);
    beam.current?.setAttribute("x2", x);
  }), [timeline]);
  return <section className="hook-example hook-scanner">
    <svg viewBox="0 0 160 70" aria-label="Scan trace">
      <path d="M8 58H152 M8 12V58 M8 37h20l7-11 8 23 8-24 12 11h23l8-17 8 37 15-26h35" fill="none" stroke="currentColor"/>
      <line ref={beam} x1="8" x2="8" y1="7" y2="65" stroke="var(--demo-accent)" strokeWidth="2"/>
    </svg>
    <div className="hook-example-controls">
      <button type="button" onClick={() => { timeline.seek(0); timeline.play({duration: 1600}); }}>Run scan</button>
      <button type="button" onClick={timeline.pause}>Pause</button>
    </div>
  </section>;
}

export function ReadingProgress({reducedMotion}: {reducedMotion?: boolean}) {
  const timeline = useMotionTimeline(0, {reducedMotion});
  const progress = useRef<HTMLInputElement>(null);
  const ink = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => timeline.subscribe(snapshot => {
    if (progress.current) progress.current.value = String(Math.round(snapshot.progress * 100));
    ink.current?.style.setProperty("--read", `${100 * snapshot.progress}%`);
  }), [timeline]);
  return <section className="hook-example hook-reading">
    <div className="hook-reading-page" ref={ink} aria-hidden="true"><i/><i/><i/><i/></div>
    <label>Reading progress <input ref={progress} type="range" min="0" max="100" defaultValue="0" onInput={event => timeline.seek(event.currentTarget.valueAsNumber / 100)}/></label>
    <div className="hook-example-controls">
      <button type="button" onClick={() => timeline.play({duration: 1200})}>Resume</button>
      <button type="button" onClick={() => timeline.play({duration: 600, to: 0})}>Rewind</button>
    </div>
  </section>;
}
