# Physics motion

Five unbranded React components, based on the approved motion studies. Copy
PhysicsMotion.tsx, physics-motion.css and spring-physics.ts together.

- InterruptibleCard: controlled expanded state, caller artwork, title, actions and content.
- MorphToolbar: controlled compact/toolbar/panel modes, arbitrary tools and settings.
- ProximityDock: caller icons, selection, radius, magnification, keyboard navigation.
- ReactiveField: attraction or repulsion, radius, strength, spacing and colors; Canvas rendering.
- SpringPlayground: controlled physics configuration, replay and timeline scrubbing.

Each component accepts className and style. Surface tokens include --pm-surface,
--pm-ink, --pm-muted, --pm-border and --pm-shadow. No backend or product identity required.

spring-physics.ts exposes a closed-form oscillator for underdamped, critically
damped and overdamped motion. springStep preserves position and velocity across
target changes. useSpringVector schedules frames only while unsettled.
ReactiveField pauses its rendering loop offscreen and after settling.
Reduced-motion preferences suppress physical movement where appropriate.

The gallery-specific artwork, icons and controls are in src/design/PhysicsGallery.tsx.
