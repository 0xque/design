# Advanced interactions

Five independent React/TypeScript components with caller-owned state and content.
Copy AdvancedInteractions.tsx, advanced-interactions.css, PhysicsMotion.tsx,
physics-motion.css and spring-physics.ts. Install React and Motion.

- ContextualToolbar: provide selectable DOM children, actions and an onAction
  callback. Actions receive the native selected text, offsets and Range. The
  toolbar anchors to the real selection geometry; the caller owns formatting,
  links or other actions. Supports keyboard toolbar navigation and dismissal.
- ElasticRangeSlider: controlled two-value range with independent thumbs,
  min/max/step/minGap, pointer capture, keyboard input and a spring release.
  Visual overshoot never changes the legal numeric bounds.
- VariableTypography: provide text and a real variable font family loaded by
  your application. Per-grapheme weight is driven by pointer distance (or
  keyboard traversal); cells reserve the maximum-weight glyph width.
  Radius, font size, weight range and spring settings are configurable.
- ZoomableTimeline: provide duration, lane/clip data, controlled viewport
  and playhead callbacks. Zoom stays anchored to the playhead when visible;
  the overview and main tracks share one time coordinate system. Zoom
  animates, overview dragging follows the pointer, keyboard controls work.
- DirectionalNavigation: provide a controlled page stack, onBack/onNavigate
  callbacks and current panel children. Breadcrumbs and the direction of
  movement follow stack depth. Departing panels become inert.

All components accept className and style, and use local --ai-* surface,
edge, ink, muted and accent CSS tokens. Reduced-motion preferences are
respected. The gallery fixtures are separate from reusable code. Fonts
must be supplied by the host app; none are included in this source bundle.
