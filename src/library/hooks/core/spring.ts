import {DEFAULT_SPRING, springSettled, springStep, type SpringConfig, type SpringState} from "../../spring-physics";
import {browserFrameClock, createFrameLoop, type FrameClock} from "./frame";

export type SpringOptions = {
  spring?: SpringConfig;
  /** Position tolerance in value units. Velocity tolerance is ten times this value per second. */
  epsilon?: number;
  /** Cap elapsed seconds passed to the analytical solver. Defaults to Infinity. */
  maxStep?: number;
  clock?: FrameClock;
  reducedMotion?: boolean;
};

export type SpringTargetOptions = {
  /** Value units per second. Omit to keep the current velocity. */
  velocity?: number;
  onRest?: () => void;
};

export type SpringSignal = {
  get(): Readonly<SpringState>;
  subscribe(listener: (state: Readonly<SpringState>) => void): () => void;
  /** Set an immediate position and cancel any outstanding target. */
  set(position: number, velocity?: number): void;
  animateTo(position: number, options?: SpringTargetOptions): void;
  /** Cancel the target and retain the current position and velocity. */
  stop(): void;
};

export function createSpring(initial: number, options: SpringOptions = {}) {
  let state: Readonly<SpringState> = {position: Number.isFinite(initial) ? initial : 0, velocity: 0};
  let settings = options;
  let loop = createFrameLoop(options.clock ?? browserFrameClock, options.maxStep);
  let active: {position: number; onRest?: () => void} | undefined;
  const listeners = new Set<(state: Readonly<SpringState>) => void>();

  function publish(next: Readonly<SpringState>) {
    if (state.position === next.position && state.velocity === next.velocity) return;
    state = next;
    listeners.forEach(listener => listener(next));
  }

  function stop() {
    active = undefined;
    loop.stop();
  }

  function finish(target: NonNullable<typeof active>) {
    stop();
    publish({position: target.position, velocity: 0});
    target.onRest?.();
  }

  function tolerance() {
    const value = settings.epsilon;
    return value !== undefined && value > 0 && Number.isFinite(value) ? value : undefined;
  }

  function run(target: NonNullable<typeof active>) {
    const epsilon = tolerance();
    if (settings.reducedMotion || springSettled(state, target.position, epsilon)) {
      finish(target);
      return;
    }
    loop.start(dt => {
      if (active !== target) return false;
      if (dt === 0) return true;
      const next = springStep(state, target.position, dt, settings.spring ?? DEFAULT_SPRING);
      if (springSettled(next, target.position, tolerance())) {
        finish(target);
        return false;
      }
      publish(next);
      return true;
    });
  }

  const signal: SpringSignal = {
    get: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    set(position, velocity = 0) {
      if (!Number.isFinite(position)) return;
      stop();
      publish({position, velocity: Number.isFinite(velocity) ? velocity : 0});
    },
    animateTo(position, {velocity = state.velocity, onRest} = {}) {
      if (!Number.isFinite(position)) return;
      stop();
      const target = {position, onRest};
      active = target;
      publish({position: state.position, velocity: Number.isFinite(velocity) ? velocity : state.velocity});
      if (active === target) run(target);
    },
    stop,
  };

  return {
    signal,
    configure(next: SpringOptions) {
      const replaceLoop = settings.clock !== next.clock || settings.maxStep !== next.maxStep;
      settings = next;
      if (replaceLoop) {
        loop.stop();
        loop = createFrameLoop(next.clock ?? browserFrameClock, next.maxStep);
      }
      if (active && (replaceLoop || next.reducedMotion)) run(active);
    },
  };
}
