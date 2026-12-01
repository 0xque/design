import {useEffect, useRef, useState} from "react";
import type {KeyboardEvent, PointerEvent} from "react";
import {Button} from "../library/Primitives";
import {useSpringVector} from "../library/PhysicsMotion";
import {DEFAULT_SPRING, SPRING_PRESETS} from "../library/spring-physics";
import type {SpringConfig} from "../library/spring-physics";
import "./motion-lab.css";

type Point = [x: number, y: number];
const leftStop: Point = [28, 50];
const rightStop: Point = [72, 50];
const initialSpring = SPRING_PRESETS.Bouncy;
const presets = Object.entries({...SPRING_PRESETS, Default: DEFAULT_SPRING});
const controls = [
  {key: "stiffness", label: "Stiffness", min: 40, max: 460, step: 1, unit: "N/m"},
  {key: "damping", label: "Damping", min: 4, max: 60, step: 1, unit: "N·s/m"},
  {key: "mass", label: "Mass", min: 0.5, max: 2, step: 0.1, unit: "kg"},
] satisfies {key: keyof SpringConfig; label: string; min: number; max: number; step: number; unit: string}[];

function springFromQuery(search: string): SpringConfig {
  const params = new URLSearchParams(search);
  const spring = {...initialSpring};
  for (const {key, min, max, step} of controls) {
    const [raw, repeated] = params.getAll(key);
    if (raw === undefined || repeated !== undefined || !/^\d+(?:\.\d0*)?$/.test(raw)) continue;
    const value = Number(raw);
    if (value >= min && value <= max && Number.isInteger(value * (1 / step))) spring[key] = value;
  }
  return spring;
}

function springQuery(config: SpringConfig) {
  const params = new URLSearchParams(controls.map(({key}) => [key, String(config[key])]));
  return `?${params}`;
}

function clampTarget(value: number) {
  return Math.max(12, Math.min(88, Math.round(value)));
}

function stagePosition([x, y]: readonly number[]) {
  return {left: x + "%", top: y + "%"};
}

export default function MotionLab() {
  const [target, setTarget] = useState<Point>(leftStop);
  const [config, setConfig] = useState<SpringConfig>(initialSpring);
  const [announcement, setAnnouncement] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const targetButton = useRef<HTMLButtonElement>(null);
  const codeField = useRef<HTMLTextAreaElement>(null);
  const tuned = useSpringVector(target, config);
  const reference = useSpringVector(target, DEFAULT_SPRING);
  const activePreset = presets.find(([, spring]) => (
    spring.stiffness === config.stiffness && spring.damping === config.damping && spring.mass === config.mass
  ))?.[0];
  const code = `const spring = { stiffness: ${config.stiffness}, damping: ${config.damping}, mass: ${config.mass} };`;
  const permalink = springQuery(config);

  useEffect(() => {
    function replaySettings() {
      setConfig(springFromQuery(window.location.search));
      setCopyStatus("");
    }
    replaySettings();
    window.addEventListener("popstate", replaySettings);
    return () => window.removeEventListener("popstate", replaySettings);
  }, []);

  function updateConfig(next: SpringConfig) {
    const query = springQuery(next);
    if (query === permalink) return;
    window.history.pushState(null, "", query);
    setConfig(next);
    setCopyStatus("");
  }

  function moveTarget(next: Point) {
    setTarget(next);
    setAnnouncement(`Target at ${next[0]}% across, ${next[1]}% down.`);
  }

  function sendAcross() {
    moveTarget(target[0] < 50 ? rightStop : leftStop);
  }

  function steer(event: KeyboardEvent<HTMLButtonElement>) {
    const [x, y] = target;
    let next: Point;
    switch (event.key) {
      case "ArrowLeft": next = [clampTarget(x - 5), y]; break;
      case "ArrowRight": next = [clampTarget(x + 5), y]; break;
      case "ArrowUp": next = [x, clampTarget(y - 5)]; break;
      case "ArrowDown": next = [x, clampTarget(y + 5)]; break;
      default: return;
    }
    event.preventDefault();
    moveTarget(next);
  }

  function aim(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    setTarget([
      clampTarget(100 * (event.clientX - bounds.left) / bounds.width),
      clampTarget(100 * (event.clientY - bounds.top) / bounds.height),
    ]);
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopyStatus("Spring settings copied.");
    } catch {
      codeField.current?.focus();
      codeField.current?.select();
      setCopyStatus("Code selected. Use your device’s copy command.");
    }
  }

  return (
    <div className="motion-lab-workbench">
      <section className="motion-lab-demo" aria-label="Spring comparison">
        <div className="motion-lab-legend">
          <span><i className="motion-lab-key tuned" />Tuned spring</span>
          <span><i className="motion-lab-key reference" />Querencia default</span>
          <span><i className="motion-lab-key target" />Target</span>
        </div>
        <div
          className="motion-lab-stage"
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return;
            event.preventDefault();
            targetButton.current?.focus({preventScroll: true});
            event.currentTarget.setPointerCapture(event.pointerId);
            aim(event);
          }}
          onPointerMove={event => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) aim(event);
          }}
        >
          <span className="motion-lab-stop" style={stagePosition(leftStop)} aria-hidden="true">A</span>
          <span className="motion-lab-stop" style={stagePosition(rightStop)} aria-hidden="true">B</span>
          <span className="motion-lab-marker reference" style={stagePosition(reference)} aria-hidden="true" />
          <span className="motion-lab-marker tuned" style={stagePosition(tuned)} aria-hidden="true" />
          <button
            ref={targetButton}
            className="motion-lab-target"
            style={stagePosition(target)}
            type="button"
            aria-label="Spring target"
            aria-describedby="motion-lab-instructions"
            onKeyDown={steer}
            onClick={event => { if (event.detail === 0) sendAcross(); }}
          />
        </div>
        <div className="motion-lab-stage-footer">
          <Button variant="primary" size="lg" onClick={sendAcross}>Send across <span aria-hidden="true">↔</span></Button>
          <p id="motion-lab-instructions">Drag the target, or focus it and use the arrow keys. Press Enter or Send across again to reverse mid-flight.</p>
          <span className="gallery-sr" role="status">{announcement}</span>
        </div>
      </section>
      <section className="motion-lab-settings" aria-labelledby="motion-lab-settings">
        <h2 id="motion-lab-settings">Spring settings</h2>
        <div className="motion-lab-presets" role="group" aria-label="Spring presets">
          {presets.map(([name, spring]) => (
            <Button key={name} size="sm" aria-pressed={activePreset === name} onClick={() => updateConfig(spring)}>
              {name}
            </Button>
          ))}
        </div>
        <div className="motion-lab-fields">
          {controls.map(({key, label, min, max, step, unit}) => (
            <label key={key} className="motion-lab-field">
              <span>{label} <span>{config[key]} {unit}</span></span>
              <input
                aria-label={label}
                aria-valuetext={`${config[key]} ${unit}`}
                type="range"
                min={min}
                max={max}
                step={step}
                value={config[key]}
                onChange={event => updateConfig({...config, [key]: event.currentTarget.valueAsNumber})}
              />
            </label>
          ))}
        </div>
        <div className="motion-lab-export">
          <label htmlFor="motion-lab-code">Use with <a href="/library/spring-physics.ts" download>Querencia’s spring solver</a></label>
          <textarea id="motion-lab-code" ref={codeField} readOnly value={code} rows={3} spellCheck={false} />
          <Button onClick={copyCode}>Copy code</Button>
          <a href={permalink}>Settings permalink</a>
          <span className="motion-lab-copy-status" role="status">{copyStatus}</span>
        </div>
      </section>
    </div>
  );
}
