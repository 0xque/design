# Querencia design library

Reusable React components, motion primitives, and data visualization. Parallax is the first source case study, not the identity of the component library.

## Run
Use Node and npm with the committed package lock. Install dependencies with npm ci, then npm run dev or npm run build. Astro generates the static docs site. Motion and primitive modules in src/library use React and their own scoped CSS; import tokens.css or supply equivalent variables. Chart modules use the original Bklit dependencies and Tailwind styles.

## Reuse
Copy the source files listed in public/library/registry.json and import their paired CSS (already imported by each TSX file). MorphTimeline takes arbitrary interval IDs, lanes, mark geometry, and trigger configuration. WordmarkReveal takes arbitrary text and SVG content. Marquee takes rows of strings, SplitLayers takes two SVG node groups. No Parallax API or account required.

The original Parallax landing specimens remain at /examples/parallax/. All displayed data is synthetic. src/components/charts is copied from current upstream main, with original dependencies and notices. The source archive includes the build inputs, audit and licenses, but not node_modules, credentials, or build outputs.

## Audit
See public/audit/report.md, raw.json, inventory.json, and contrast.json. scripts/audit.py accepts a local clone of the upstream repository with origin/main and origin/pr9 refs. The report distinguishes observed tokens, normalized decisions and accessibility corrections.

## Licensing
AGPL-3.0 as stated by Parallax's upstream credits; preserve LICENSE, UPSTREAM-NOTICE.md and bundled third-party notices. The source snapshot is from Parallax main and PR #9; no changes to the upstream repository are required. See UPSTREAM_COMMIT for the original motion snapshot.

## Source archive and browser checks
After committing source changes, run `git archive --format=tar.gz --prefix=querencia-design/ -o public/library/source.tar.gz HEAD`, then `npm run build`. The source archive is generated, not tracked. To run the browser regression suite, serve dist locally, set TEST_URL and PLAYWRIGHT_MODULE (an installed Playwright module path) and optionally CHROMIUM_PATH, then run node scripts/browser-test.mjs.

## Gallery and REPRO
The root page is an interaction-first gallery, with minimal component names, optional settings, and source links. The previous Parallax specimens remain at /examples/parallax/ and the full audit remains at /audit/report.md.

REPRO reference: https://repro.querencia.art/ (source revision e910ec8a9a5ca9ba98a7d932f3ad9c78832700ac). FoilWordmark, ReadingRuler, SpringMarker, and FileDisclosure are reusable React/CSS adaptations of its public interaction patterns. The reading ruler is an independent implementation with a scroll-container API, not a redistribution of the private vendored minimap package. The reading rule handoff is demonstrated in a contained reader rather than bound to global page geometry. The foil wordmark accepts caller typography and uses local serif fallbacks by default; no REPRO font asset or private repository source tree is redistributed. Checkout results are saved synthetic evidence, never a live execution.

## Orchard source and native specimens
The gallery includes six featured Orchard specimens and a full native Svelte catalogue at /orchard/. Install both dependency sets: npm ci --ignore-scripts at the root and npm --prefix orchard-preview ci --ignore-scripts. The root build regenerates the isolated native preview. Original source and generated Graft UI package are under orchard-preview/; its README records source and adaptation boundaries. The raw audit and semantic token files are accessible under /audit/ and /library/. All native fixtures are local, not connected to any live infrastructure.

## Brand-neutral motion components

The main gallery uses seven native React specimens rather than the upstream Orchard iframe demos. LiquidMenu, ActivityIsland, RollingNumber, SpotlightSearch, NotificationStack, SpringTabs and StaggeredText are independent implementations of interaction patterns, not copies of Orchard's application screens. They use caller-supplied content, callbacks and local CSS variables. Source and copyable styles are in src/library/MotionPatterns.tsx and motion-patterns.css; the gallery-only fixtures are in src/design/NeutralMotionGallery.tsx. The original Orchard catalogue remains separately available for provenance. See public/library/motion-patterns.md for usage.

## Physics motion studies and disciplines

The gallery is grouped into Motion, Input, Spatial UI, Typography, Data and Materials.
Five additional brand-neutral components are exported from src/library/PhysicsMotion.tsx,
with shared CSS and an analytical spring solver. See public/library/physics-motion.md.
The numerical tests cover the damping regimes, time-step composition and retargeting.
Run node --experimental-strip-types scripts/physics-test.mjs and serve the built site
before running scripts/physics-gallery-test.cjs (BASE_URL, PLAYWRIGHT_MODULE, CHROMIUM_PATH).
