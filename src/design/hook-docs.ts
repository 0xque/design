import registry from "../../public/library/registry.json";

type HookDoc = {
  summary: string;
  examples: readonly [string, string];
  keys: readonly [string, string];
  preference: string;
  signature: string;
  options: readonly (readonly [name: string, type: string, defaultValue: string, description: string])[];
  methods: readonly (readonly [name: string, description: string])[];
};

const springOptions = [
  ["spring", "SpringConfig", "{stiffness: 170, damping: 22, mass: 1}", "Damped oscillator coefficients. SpringConfig accepts all three numbers."],
  ["epsilon", "number", "0.001", "Rest requires position error below this value and speed below ten times this value."],
  ["maxStep", "number", "Infinity", "Optional cap in seconds per update. Excess time in long frames is dropped when capped."],
  ["clock", "FrameClock", "browser RAF", "Inject request, cancel and now methods. Use a common millisecond origin for now and frame timestamps."],
  ["reducedMotion", "boolean", "system", "Overrides prefers-reduced-motion. Reduced motion completes spring targets immediately."],
] as const;

const gestureOptions = [
  ["smoothing", "number", "0.4", "Weight of the latest velocity sample, clamped between zero and one."],
  ["minSampleMs", "number", "8", "Minimum time interval used for velocity estimation, with a lower limit of 1 ms."],
  ["idleMs", "number", "100", "Release speed becomes zero after this many milliseconds without movement."],
] as const;

export const hookDocs = {
  useSpring: {
    summary: "Spring a number toward a target. Retarget from its current position and velocity, and subscribe to draw on HTML, SVG or canvas.",
    examples: ["Pendulum", "Desk light"],
    keys: ["Tab to either stop and press Enter or Space. Switch stops mid-swing to retarget.", "Activate Desk light with Enter or Space."],
    preference: "Reduced motion jumps to the target and reports zero velocity.",
    signature: "useSpring(initial: number, options?: SpringOptions): SpringSignal",
    options: springOptions,
    methods: [
      ["get(), subscribe(listener)", "Read a {position, velocity} snapshot or listen for changes. subscribe returns an unsubscribe function and does not call the listener initially."],
      ["set(position, velocity = 0)", "Cancel the target and jump to a position. Velocity uses value units per second."],
      ["animateTo(position, {velocity?, onRest?}?)", "Retarget while preserving velocity unless you supply one. onRest runs once when that target completes."],
      ["stop()", "Cancel the target and retain the current sample."],
    ],
  },
  useElasticDrag: {
    summary: "Capture a drag on one axis, resist overshoot and pass release velocity into the spring that settles it.",
    examples: ["Shuttle", "Lift"],
    keys: ["Drag the handle or use Left, Right, Home and End. Escape cancels a drag.", "Drag the lift. Use Up or Down to change levels, or activate it to travel to an end."],
    preference: "Direct manipulation still works. Reduced motion jumps to the release target.",
    signature: "useElasticDrag<T extends Element>(options: ElasticDragOptions<T>)",
    options: [
      ["target", "number", "required", "Controlled settled coordinate. Reflect the next target from onTargetChange."],
      ["bounds", "readonly [number, number]", "required", "Increasing lower and upper coordinates."],
      ["axis / unitsPerPixel", '"x" | "y" / number', '"x" / 1', "Convert pointer deltas to value units. A negative factor reverses the axis."],
      ["resistance", "number", "0.2", "Fraction of out-of-bounds travel to keep."],
      ["overshootBounds", "readonly [number, number]", "unset", "Optional hard clamps applied after resistance."],
      ["projectionSeconds / velocityLimit", "number / number", "0.18 / Infinity", "Project the last position ahead using velocity capped in value units per second."],
      ...gestureOptions,
      ["onPress", "(event: React.PointerEvent<T>) => boolean | void", "unset", "Focus or configure the handle. Return false to decline the captured gesture."],
      ["resolveTarget", "(release: ElasticRelease) => number", "clamp projected position", "Choose a snap point from {position, velocity, projected, sample}. Cancellation returns to target."],
      ["onTargetChange", "(target: number, reason: GestureEnd) => void", "unset", "Receive the release or cancellation target and its reason."],
      ...springOptions,
    ],
    methods: [
      ["bind, held, cancel()", "Spread bind on the handle. held tracks discrete gesture state. cancel releases pointer capture and returns to the controlled target."],
      ["spring", "The stable SpringSignal. Subscribe for frame updates or use set and animateTo for non-pointer controls."],
    ],
  },
  useGesture: {
    summary: "Read one captured pointer at a time with typed caller context, consistent deltas, filtered velocity and explicit cancellation.",
    examples: ["Plotter", "Image wipe"],
    keys: ["Focus the plot and use arrow keys. Escape restores the position at the start of a drag.", "Focus the split handle and use Left or Right. Escape cancels a drag."],
    preference: "These examples map input directly to positions. The hook starts no animation.",
    signature: "useGesture<T extends Element, Context = undefined>(options: GestureOptions<T, Context>)",
    options: [
      ["onStart", "(sample, context, event) => boolean | void", "unset", "Return false to decline the gesture. Focus, prevent default and event propagation remain caller-controlled."],
      ["onMove", "(sample, context, event) => void", "unset", "Receive a sample for each accepted move."],
      ["onEnd", "(sample, context, reason: GestureEnd) => void", "unset", "Receives release, pointercancel, lostcapture or cancel. Cancelled and stale releases have zero velocity."],
      ...gestureOptions,
      ["now", "() => number", "performance.now", "Optional injected monotonic millisecond clock."],
    ],
    methods: [
      ["bind(context)", "Get pointer handlers for an HTML or SVG element. GestureSample has pointerId, pointerType, point, delta, maxDelta and velocity (CSS px/s)."],
      ["cancel()", "Release capture and end the active gesture. Bind Escape or other keyboard commands in your own markup."],
    ],
  },
  useProximity: {
    summary: "Map distance from a pointer, focus position or other coordinate to Gaussian weights across a row of stable centers.",
    examples: ["Signal bars", "Type finder"],
    keys: ["Focus any band using Tab. Tap or activate a band to select it.", "Use the native slider with arrow keys to move the focal point."],
    preference: "Weights are immediate. The signal bars suppress their CSS transition when motion is reduced.",
    signature: "useProximity(centers: readonly number[], focal: number | null, options: ProximityOptions)",
    options: [
      ["radius", "number", "required", "A distance scale in the units of centers and focal."],
      ["spread", "number", "0.43", "Scale factor for radius. Standard deviation has a minimum of one unit."],
    ],
    methods: [
      ["weights, nearest", "Weights in input order and the nearest center index, with ties resolved by first occurrence. A null focal point returns zeros and nearest = -1."],
    ],
  },
  useFluidReorder: {
    summary: "Keep a provisional keyed order during drag, then commit in one change. Use the same key rules for direct keyboard moves.",
    examples: ["Running order", "Palette"],
    keys: ["Drag a row or use arrow keys, Home and End. Escape restores the prior order during a drag.", "Arrange the swatches with a pointer or the arrow keys."],
    preference: "The hook updates order and keeps animation optional. These examples move directly between slots.",
    signature: "useFluidReorder<K extends string | number>(options: FluidReorderOptions<K>)",
    options: [
      ["keys", "readonly K[]", "required", "Unique stable keys in the current controlled order."],
      ["onReorder", "(keys: K[]) => void", "required", "Commit a new order in the caller. External changes to keys invalidate a provisional order."],
    ],
    methods: [
      ["order, active", "Read the draft order during a gesture and the active key, or null when idle."],
      ["start(key), preview(index)", "Start a transaction and move its key to the clamped destination index. Your layout supplies that index."],
      ["commit(), cancel()", "Commit a changed order and receive its keys, or null when there is no change. Cancel restores the controlled order."],
      ["move(key, index)", "Apply a direct move when idle. Returns true for a committed change."],
    ],
  },
  useSharedLayout: {
    summary: "Measure keyed elements before and after a layout change. Animate the destination, including when the key moves to a different DOM node.",
    examples: ["Dispatch", "Index layout"],
    keys: ["Activate Dispatch notes with the keyboard. Activate Return to draft to send it back.", "Activate Tile index to switch between rows and tiles."],
    preference: "Reduced motion cancels layout animation and applies the new layout immediately.",
    signature: "useSharedLayout<K>(options: SharedLayoutOptions<K>)",
    options: [
      ["elements", "() => Iterable<readonly [K, HTMLElement | SVGElement]>", "required", "Read the current elements with unique keys scoped to this hook."],
      ["duration / easing", "number / string", "220 ms / cubic-bezier(.2,.8,.2,1)", "Web Animations timing for the destination element."],
      ["scale", "boolean", "false", "Animate width and height ratios using a top-left transform origin."],
      ["reducedMotion", "boolean", "system", "Overrides prefers-reduced-motion."],
    ],
    methods: [
      ["capture()", "Read visible geometry immediately before a state change, including the current position of a running animation."],
      ["play()", "Call in a layout effect after the change. Animate matching keys whose geometry moved. The hook owns transform on measured elements during playback."],
      ["cancel()", "Stop running animations."],
    ],
  },
  useMotionTimeline: {
    summary: "Run an interruptible playhead between normalized positions. Seek, pause and reverse it while keeping the renderer in charge of the frame.",
    examples: ["Scan trace", "Reading progress"],
    keys: ["Activate Run scan, then Pause to stop at the current frame.", "Use the range input to scrub. Activate Resume or Rewind to animate from that position."],
    preference: "Reduced motion completes playback immediately. Seeking stays available.",
    signature: "useMotionTimeline(initial?: number, options?: MotionTimelineOptions): MotionTimeline",
    options: [
      ["initial", "number", "0", "Initial progress between zero and one. Read once."],
      ["clock", "FrameClock", "browser RAF", "Inject a frame clock. A clock change pauses playback."],
      ["reducedMotion", "boolean", "system", "Overrides prefers-reduced-motion."],
    ],
    methods: [
      ["get(), subscribe(listener)", "Read {progress, playing} or listen for changed snapshots. subscribe returns an unsubscribe function."],
      ["play({duration, to = 1, ease = linear})", "Play from the current progress for duration milliseconds. ease maps elapsed progress from 0 to 1. Nonpositive durations snap."],
      ["seek(progress), pause()", "Seek clamps progress to [0, 1] and stops playback. Pause stops at the current position."],
    ],
  },
} satisfies Record<string, HookDoc>;

export type HookName = keyof typeof hookDocs;

function isHookName(name: string): name is HookName {
  return Object.hasOwn(hookDocs, name);
}

export const hooks = registry.hooks.map(entry => {
  const {name} = entry;
  if (!isHookName(name)) throw new Error(`Missing documentation for ${name}`);
  return {...entry, name, ...hookDocs[name]};
});

export type HookPageData = typeof hooks[number];
