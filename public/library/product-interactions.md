# Product interactions

Six reusable React/TypeScript components. Copy ProductInteractions.tsx and
product-interactions.css. They require React and Motion, already used by the
library. Caller-owned data and callbacks are the source of truth.

- SmartQueryComposer takes a controlled QueryGroup tree, field definitions,
  onChange and optional matchCount. Rule fields, operators and values are
  editable, and nested all/any groups are supported. matchesQuery evaluates
  that AST against a record. Field suggestions use native datalists.
- HierarchicalDragTree takes nodes with unique IDs and parent IDs, controlled
  expanded folder IDs and callbacks. Drag by the grip; Enter/Space picks up
  or drops a keyboard selection, arrow keys choose destinations, Escape
  cancels. moveTreeNode rejects cycles and invalid parents.
- ConstraintSplitPanes takes controlled width/collapsed state, two content
  slots, min sizes and snap widths. Direct drag uses real measured dimensions,
  snap hysteresis, and a larger release threshold to avoid chatter. Programmatic
  and keyboard changes settle with a spring; keyboard Home/End collapse/expand.
  When the host cannot satisfy both minimums they scale proportionally.
- TimelineEditor takes tracks, clips with start/end times, duration, playhead
  and edit callbacks. Drag a clip or its trim handles; arrow keys nudge,
  Shift accelerates, the ruler scrubs. resolveTimelineEdit preserves clip
  length on moves, checks legal gaps and snaps both edges. This is a bounded
  editor study, not a complete nonlinear video editing engine. The caller
  owns playback, media, overlap policy, and valid initial intervals.
- AdvancedDataTable takes unique column and record IDs, controlled widths,
  pinning, order and sort. Use the header grip or arrows to reorder within
  the pinned/unpinned group; pin buttons move columns to the sticky region;
  separators resize. Values are keyed by column ID, not index. It is a
  lightweight table for modest datasets, not a virtualized grid.
- TransactionalUndo is a fixed-height in-flow notification with undo and
  optional dismiss callbacks. useTransactionalUndo(initial) stores one latest
  pending reversible operation. Pass pure apply and reverse functions;
  reverse receives current state, not a stale snapshot. Earlier transactions
  remain applied. It is intentionally not a full multi-step history stack.

All components accept className and style. The --pi-* scoped tokens can be
overridden. Direct gestures do not intentionally trail the pointer; completed
layout changes use restrained transitions. Reduced-motion preferences disable
nonessential animation. The gallery demo fixtures are not runtime dependencies.
