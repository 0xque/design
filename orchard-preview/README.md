# Orchard design system extraction

Upstream: https://github.com/hackclub/orchard
Pinned source: 57787ae019484f48281d6ae844c9608f6782d6bb
License: AGPL-3.0-only (upstream LICENSE retained). This is an independent specimen gallery, not an official Orchard deployment.

- upstream/: original component files, design tokens, UI catalogue and source documentation. All 117 frontend UI primitives, 32 patterns, 224 application components, 27 landing components, and 23 docs components/overrides are inventoried and copied.
- kit/: the output of Orchard's own packages/graft-ui/scripts/sync.mjs, with upstream package metadata and license. 98 Svelte source files, including ConfirmModal. For an existing Orchard graft, use the official @orchardlabs/graft-ui package as described by its upstream README. Some components need host context and optional dependencies.
- src/: native Svelte 5 specimen runtime, adapted from the developer catalogue. The original UI/pattern components remain intact; demo fixtures, application navigation/API boundaries and gallery shell are adapted. No Orchard account or infrastructure connection. API calls return a local unavailable response; assets are placeholders; browser CSP blocks external requests. Do not use demo credentials in a real system.
- Public source-linked evidence is in ../public/audit/orchard-inventory.json, orchard-raw.json, orchard-report.md and ../public/library/orchard-tokens.{css,json}.
- Theme values are preserved rather than merged with Parallax or REPRO. Font names and role mapping are documented, but font binaries are not included; the preview uses system font fallbacks. App-specific screens and server-dependent components are extracted as reference, not all independently executable.
- Build from this folder with npm ci --ignore-scripts, then npm run build. Output goes to dist/orchard within this directory; serve dist locally and open /orchard/. This reference is not deployed. For an embedded specimen add ?preview=liquid-new (or another specimen id) and optionally &theme=light.
