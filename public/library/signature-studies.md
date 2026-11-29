# Signature interactions

Eight brand-neutral React and TypeScript components with real interactions.
Copy SignatureStudies.tsx, SignatureMaterials.tsx, signature-studies.css,
DataReadout.tsx, data-readout.css, PhysicsMotion.tsx, physics-motion.css and
spring-physics.ts. Requires React and Motion. No new runtime package.

- FluidWorkspaceDocking: controlled dock state, arbitrary workspace content,
  panel content and optional navigation. Drag the header to preview a dock;
  Left/Right/Home dock or float it from the keyboard. The preview reserves
  real canvas space. Set dockWidth and spring to customize.
- FocusLens: controlled active record and caller-owned labels, values and
  details. A fixed-height list grows its active row and compresses its
  neighbors; pointer, focus and arrow keys select records.
- IntelligentConnectors: controlled nodes, compatible named ports, links and
  callbacks. routeConnector computes a rectilinear visibility-grid route
  avoiding padded obstacle interiors. No connection is committed when no
  valid route exists. Move nodes or connect ports by pointer or keyboard.
  Intended for small editor canvases, not a full graph editor.
- MomentumHandoff: controlled expansion with measured pointer release
  velocity entering the same damped spring integrator. Content and spring are
  caller-owned. Upward drag/flick expands, downward collapses.
- InkToGeometry: controlled sampled stroke and refinement state. fitInkStroke
  uses arc-length resampling and geometric fits for straight lines, circles
  and axis-aligned rectangles; unsupported shapes remain freeform.
- DynamicReliefLighting: caller-supplied normalized light position, height
  field and tint. Canvas calculates finite-difference normals, diffuse and
  specular shading and approximate height-field occlusion. This is a sampled
  material simulation, not a full physically based renderer.
- ParticleTypography: caller text and font family, spacing, radius, spring
  parameters and optional controlled disturbance. Glyphs are rasterized to
  rest-position particles. Offscreen simulation pauses; reduced motion
  renders the original glyph samples.
- TemporalComparison: stable data IDs with labels and before/after values,
  controlled active datum and mode. Shared x coordinate and actual
  differences. Pointer, touch and keyboard inspection. No sample data is
  part of the reusable component.

DataReadout uses the same vendored Bklit TooltipBox and TooltipContent as the
area chart. Place it in a relative .q-data-readout-host with a normalized
anchor, title, rows and optional extra content. Set anchorViewBox when the
anchor is in the direct SVG child's viewBox; measured letterboxing is included.
The native Bklit panel, typography, spring motion and theme tokens are shared.
Use size="compact" for dense plots: smaller padding, markers and typography,
with real layout sizing rather than a transform. TemporalComparison opts in;
other charts retain their default density.
ChartMorph uses the same adapter. Use the complete source archive for the
vendored chart modules, utility imports and Tailwind setup (rather than only
copying the two adapter files). No new npm packages are required in this repo.
Signature gallery parameters open from the bottom control strip.
