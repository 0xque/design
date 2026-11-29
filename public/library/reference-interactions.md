# Recording reference studies

The November 29 recording of the Craft archive at https://2023.rauno.me/craft
was reviewed at one- and two-second intervals. These are independent React
implementations, not embedded reference videos or copies of the site's code.

- 00:05-00:11: ProximityDock uses 40px resting circles, upward magnification,
  separators, a fixed-height pill and contextual tooltip. Icons, callbacks,
  spring and sizing remain configurable.
- 00:14-00:17: SpatialTooltip is a black pill with one moving tooltip,
  pointer and keyboard selection, and optional notification dots.
- 00:25-00:29: ExclusionTabs uses a measured 32px pill matching the active
  label width, 14px type and blended text. Optional panel content remains
  available; the gallery shows only the tab strip.
- 00:34-00:39: VanishInput is a 250x40px controlled input, with canvas
  particles sampled from the actual input text. Enter submits and dissolves
  the glyphs; new typing interrupts it. Reduced motion clears immediately.
- 00:53-01:00: the existing gallery theme change uses a circular View
  Transition from the header or dock theme button, with a persisted preference.

The six existing Craft studies from PR 16 are retained. Not all of their
states were enlarged in the recording. The original site's custom font
and branded artwork are not distributed; exact pixel parity across fonts,
browser zoom, video compression and display scaling is not asserted.

ThemeMorphIcon: a standalone React SVG glyph with a continuous moving mask,
changing disk radius, retracting rays and a lightly overshooting timing curve.
Pass mode="light" or mode="dark" for controlled use, or omit it to inherit
the gallery/data-theme ancestor. Copy ThemeMorphIcon.tsx and theme-morph-icon.css.
The gallery header and proximity dock share this glyph. The initiating SVG is
isolated from the root view-transition snapshot during the circular reveal.
