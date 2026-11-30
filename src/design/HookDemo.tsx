import {useState} from "react";
import type {ComponentType} from "react";
import type {HookName} from "./hook-docs";
import {Dimmer, Pendulum} from "../library/examples/spring";
import {Lift, Shuttle} from "../library/examples/elastic-drag";
import {Plotter, Wipe} from "../library/examples/gesture";
import {SignalBars, TypeFinder} from "../library/examples/proximity";
import {Palette, RunningOrder} from "../library/examples/fluid-reorder";
import {Dispatch, IndexLayout} from "../library/examples/shared-layout";
import {ReadingProgress, Scanner} from "../library/examples/motion-timeline";

type Sample = ComponentType<{reducedMotion?: boolean}>;
const samples: Record<HookName, readonly [Sample, Sample]> = {
  useSpring: [Pendulum, Dimmer],
  useElasticDrag: [Shuttle, Lift],
  useGesture: [Plotter, Wipe],
  useProximity: [SignalBars, TypeFinder],
  useFluidReorder: [RunningOrder, Palette],
  useSharedLayout: [Dispatch, IndexLayout],
  useMotionTimeline: [Scanner, ReadingProgress],
};

export function HookDemo({name, labels, keys}: {name: HookName; labels: readonly [string, string]; keys: readonly [string, string]}) {
  const [index, setIndex] = useState<0 | 1>(0);
  const [reduce, setReduce] = useState(false);
  const Sample = samples[name][index];

  return <div className="hook-demo">
    <div className="hook-demo-bar">
      <div className="hook-demo-switch" role="group" aria-label="Example">
        {([0, 1] as const).map(i => <button type="button" key={i} aria-pressed={i === index} onClick={() => setIndex(i)}>{labels[i]}</button>)}
      </div>
      <label className="hook-motion-select">Motion
        <select value={reduce ? "reduced" : "system"} onChange={event => setReduce(event.currentTarget.value === "reduced")}>
          <option value="system">System</option><option value="reduced">Reduced</option>
        </select>
      </label>
    </div>
    <div className="hook-stage"><Sample key={index} reducedMotion={reduce || undefined}/></div>
    <p className="hook-key-hint">{keys[index]}</p>
  </div>;
}
