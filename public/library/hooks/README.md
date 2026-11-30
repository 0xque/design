# Headless React motion

Use React 19 and a TypeScript-aware bundler. Copy a hook’s `files` list from
`public/library/registry.json`, keeping relative paths. Import the named
hook directly from the copied entry. Each entry depends on React and the
local files listed for it. The registry distributes source files.

For example, from the root of your React project, set `QUERENCIA_SRC` to
the checkout’s `public/library` directory and copy the spring files:

```sh
QUERENCIA_SRC=/path/to/design/public/library
for file in hooks/useSpring.ts hooks/core/spring.ts spring-physics.ts hooks/core/frame.ts hooks/useReducedMotion.ts; do
  install -D "$QUERENCIA_SRC/$file" "src/querencia/$file"
done
```

Import `useSpring` from `./querencia/hooks/useSpring` in an application
module under `src/`. For full examples, copy the selected hook’s
`example.files` list and render either component named in
`example.exports`. The [Hooks section](/hooks/) runs those same files and
shows each option, default, and return value. To use a hook on its own,
skip the `examples/` files and provide your own markup and styling.

## Which hook to use

| Candidate | Source entry or supported mechanism |
| --- | --- |
| `useSpring`, `useAnimatedValue` | `useSpring` returns a stable number-and-velocity signal. Subscribe imperatively or opt into React renders with `useSyncExternalStore(signal.subscribe, signal.get, signal.get)`. An independent generic value store has no existing consumer in the motion sources. |
| `useElasticDrag`, `useMomentum` | `useElasticDrag` combines the captured gesture with bounds, release projection, and a spring. Use `useSpring.animateTo` with `velocity` to hand speed in from another input. The source has release-to-target behavior. Free inertial decay has no matching existing solver. |
| `useGesture` | `useGesture` captures one primary pointer, reports samples in CSS pixels, and releases on end or cancellation. Add keyboard commands through the same caller-owned state. Set `touch-action` on the handle as appropriate for the intended gestures and native scrolling. Pinch and multi-pointer recognition are outside the existing captured-drag mechanic. |
| `useMorph` | Spring or timeline progress plus caller interpolation handles matching geometry. `useSharedLayout` handles a keyed geometry handoff. Arbitrary path topology matching and retained cross-fades are separate mechanisms. |
| `useFluidReorder` | `useFluidReorder` holds a transaction for unique stable keys. The caller maps pointer coordinates to destination indices and controls keyboard policy. Use `useGesture` for pointer capture and `useSharedLayout` if the order change should move DOM boxes. |
| `useProximity`, `useMagnetic` | `useProximity` supplies weights on one axis. Compose the weight with caller-defined direction or spring points for attraction. The adaptive cursor’s DOM target modes and fallback stay in that component. |
| `useSharedLayout` | `useSharedLayout` measures keyed boxes around a commit and animates destination transforms. It owns transform on measured nodes during playback. Give the animated element a wrapper if it needs a separate transform. Portals, retained exits, and nested Motion projection stay with their existing consumers. |
| `useKineticScroll` | The scroll specimens use browser scrolling, scroll snap or scroll observation. Gallery-only Lenis manages page smoothing. The hooks leave native scrolling with the caller. |
| `useDirectionalTransition` | For a single element, map a spring or timeline to a signed offset. The original stack uses keyed Motion presence, which owns coordinated enter and exit. |
| `useElasticResize` | Use `useElasticDrag` for a one-axis size coordinate. The original split panes retain their width allocation, snap constraints, and keyboard controls. |
| `useMotionTimeline` | `useMotionTimeline` supplies a normalized playhead, timed playback, pause and seek. The caller maps progress to channels or phases. Nested tracks and staggered presence stay with their current renderers. |

Keep frame subscriptions inside an effect and return the unsubscribe
function. The initial position or progress is available on the first server
render. Spring and timeline clocks begin on demand and cancel on unmount.
Gestures update on input events. The shared layout hook uses the browser’s
Web Animations API to animate the destination element. The page examples show
keyboard equivalents for pointer input and how to apply reduced motion to
caller-owned CSS.

The source uses AGPL-3.0. Preserve the accompanying
[license](../LICENSE) and [upstream notice](../UPSTREAM-NOTICE.md).
