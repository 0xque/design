# Interaction studies

Five unbranded React components, based on the approved motion studies.
Copy InteractionStudies.tsx, interaction-studies.css, PhysicsMotion.tsx,
physics-motion.css and spring-physics.ts. Requires React and Motion.

- ElasticDrawer: controlled normalized snap value and callback, arbitrary snap
  points, custom backdrop/children, spring settings and handle height. Drag
  captures actual position and estimates release velocity; arrows and Home/End
  select snaps. The sheet belongs to its containing surface, not the document.
- FluidReorderGrid: caller-owned items with stable string IDs and arbitrary
  content; onReorder receives ordered IDs. Columns and gap are configurable.
  Pointer capture drives drag, and arrow keys reorder the focused tile.
- SpatialMinimap: caller supplies world dimensions, a controlled viewport
  (x, y, zoom), SVG scene children and optional lightweight overview scene.
  Coordinates are world-space; zoom is relative to the initial view. Both views
  share the same geometry. Pan with pointer or keyboard, zoom using controls.
  Supply a separate overview if the scene contains SVG IDs.
- AdaptiveCursor: place data-cursor="magnetic", "text", "grab" or "resize" on
  descendant targets. The wrapper scopes the overlay; actual target controls
  keep their behavior. Native cursor remains available for touch, reduced motion
  and enabled=false. Optional onModeChange reports the active context.
- ChartMorph: caller data with stable IDs, labels and finite values, controlled
  bar/line mode, formatting, color and spring settings. Bar endpoints and line
  vertices share coordinates. The chart provides per-datum keyboard inspection
  and descriptive text.

All accept className and style. Local tokens include --is-surface, --is-raised,
--is-line, --is-ink, --is-muted and --is-shadow. Gallery fixtures are separate
in src/design/InteractionGallery.tsx. No backend or branding is required.
