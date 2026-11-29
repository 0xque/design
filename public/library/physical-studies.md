# Physical interface studies

Eight standalone React + TypeScript components. Copy PhysicalStudies.tsx,
physical-studies.css, PhysicsMotion.tsx, physics-motion.css and spring-physics.ts.
Requires React and Motion. The gallery fixtures are not runtime dependencies.

- CollectiveDrag: supply items with stable IDs and lane membership, lanes,
  controlled selection, onSelectionChange and onMove. Click/Space selects;
  drag selected cards from one lane, or use Left/Right to transfer them.
- CrossSurfaceHandoff: supply assets with stable IDs, a list/grid surface,
  optional SVG artwork, and onMove. The same card interpolates its position,
  size and artwork layout. Enter/Space or Left/Right transfers it.
- SemanticZoom: provide collections of records with optional React detail
  content, controlled collection/record IDs and onViewChange.
- LinkedDataBrushing: provide x/y/category records, a controlled rectangular
  extent and callback. Scatter, category counts and histogram share actual
  selected IDs. Optional categoryColors maps each category to a color shared
  across scatter points, category bars and stacked selected histogram bins.
  The exported brushedRecords helper returns the same selection.
- ElasticContourSurface: a fixed-edge, finite-difference damped wave field.
  Configure tension, damping, strength, radius, line count and color. Pointer
  or keyboard moves the driver, Escape releases it; offscreen simulation pauses.
- DitherDissolve: wraps arbitrary React content in an ordered Bayer mask,
  with controlled visibility in [0,1], pixel size, direction and spring.
  The exported ditherMask helper computes its exact mask path and coverage.
- KineticTextReflow: controlled text container width; native wrapping and
  Motion word-level FLIP layout. Resize by handle or keyboard.
- IntelligentSnapping: supply positioned rectangles, optional SVG artwork,
  and onMove. calculateSnap provides edge/center and equal-spacing candidates
  with hysteresis. Drag or use arrow keys to nudge; Shift gives larger nudges.

All accept className/style, use local --ps-* tokens, and honor reduced-motion
preferences. Keep the input item order stable when changing lane/surface or
position. IDs must be unique. The SVG studies are bounded interactive examples,
not a full editor, analytics application, or drag-and-drop framework.
