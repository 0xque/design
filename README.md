# 0xque design library

Reusable React components, motion primitives, and data visualization. The public gallery is brand-neutral; upstream source is retained for provenance.

## Run
Use Node and npm with the committed package lock. Install dependencies with npm ci, then npm run dev or npm run build. Astro generates the static docs site. Motion and primitive modules in src/library use React and their own scoped CSS; import tokens.css or supply equivalent variables. Chart modules use the original Bklit dependencies and Tailwind styles.

## Reuse
Copy the source files listed in public/library/registry.json and import their paired CSS (already imported by each TSX file). MorphTimeline takes arbitrary interval IDs, lanes, mark geometry, and trigger configuration. WordmarkReveal takes arbitrary text and SVG content. Marquee takes rows of strings, SplitLayers takes two SVG node groups. No Parallax API or account required.

Original Parallax component source is retained in the repository, without a separate public showcase. All displayed data is synthetic. src/components/charts is copied from current upstream main, with original dependencies and notices. The source archive includes the build inputs, audit and licenses, but not node_modules, credentials, or build outputs.

## Audit
See public/audit/report.md, raw.json, inventory.json, and contrast.json. scripts/audit.py accepts a local clone of the upstream repository with origin/main and origin/pr9 refs. The report distinguishes observed tokens, normalized decisions and accessibility corrections.

## Licensing
AGPL-3.0 as stated by Parallax's upstream credits; preserve LICENSE, UPSTREAM-NOTICE.md and bundled third-party notices. The source snapshot is from Parallax main and PR #9; no changes to the upstream repository are required. See UPSTREAM_COMMIT for the original motion snapshot.

## Source archive and browser checks
After committing source changes, run `git archive --format=tar.gz --prefix=querencia-design/ -o public/library/source.tar.gz HEAD`, then `npm run build`. The source archive is generated, not tracked. To run the browser regression suite, serve dist locally, set TEST_URL and PLAYWRIGHT_MODULE (an installed Playwright module path) and optionally CHROMIUM_PATH, then run node scripts/browser-test.mjs.

## Gallery and REPRO
The root page is an interaction-first gallery, with minimal component names, optional settings, and source links. There is only one public component gallery. The full audit remains at /audit/report.md.

REPRO reference: https://repro.querencia.art/ (source revision e910ec8a9a5ca9ba98a7d932f3ad9c78832700ac). ReadingRuler, SpringMarker, and FileDisclosure are reusable React/CSS adaptations of its public interaction patterns. The reading ruler is an independent implementation with a scroll-container API, not a redistribution of the private vendored minimap package. The reading rule handoff is demonstrated in a contained reader rather than bound to global page geometry. No REPRO font asset or private repository source tree is redistributed. Checkout results are saved synthetic evidence, never a live execution.

## Orchard source and native specimens
The public gallery contains only brand-neutral components. The original native Svelte catalogue is retained as a local reference in orchard-preview/ and is not part of the public build. To build the optional local reference, run npm --prefix orchard-preview ci --ignore-scripts and npm run build:orchard. Serve orchard-preview/dist locally. Original source and generated Graft UI package are under orchard-preview/; its README records source and adaptation boundaries. The raw audit and semantic token files are accessible under /audit/ and /library/. All native fixtures are local, not connected to any live infrastructure.

## Brand-neutral motion components

The main gallery uses seven native React specimens rather than the upstream Orchard iframe demos. LiquidMenu, ActivityIsland, RollingNumber, SpotlightSearch, NotificationStack, SpringTabs and StaggeredText are independent implementations of interaction patterns, not copies of Orchard's application screens. They use caller-supplied content, callbacks and local CSS variables. Source and copyable styles are in src/library/MotionPatterns.tsx and motion-patterns.css; the gallery-only fixtures are in src/design/NeutralMotionGallery.tsx. The original Orchard catalogue remains in source only for provenance. See public/library/motion-patterns.md for usage.

## Physics motion studies and disciplines

The gallery is grouped into Motion, Input, Spatial UI, Typography, Data and Materials.
Five additional brand-neutral components are exported from src/library/PhysicsMotion.tsx,
with shared CSS and an analytical spring solver. See public/library/physics-motion.md.
The numerical tests cover the damping regimes, time-step composition and retargeting.
Run node --experimental-strip-types scripts/physics-test.mjs and serve the built site
before running scripts/physics-gallery-test.cjs (BASE_URL, PLAYWRIGHT_MODULE, CHROMIUM_PATH).

## Pull requests and checks

Use the Node version in .node-version. Install dependencies with `npm ci --ignore-scripts`, then `npx playwright install chromium` (on Linux CI use `--with-deps chromium`). Run `npm test` to build, check the spring solver and run the four public gallery browser suites. The browser runner starts and stops its own local preview. If using an existing Chromium installation, set CHROMIUM_PATH to its executable. No separate project checkout is required.

Create a feature branch from main, commit the change, push the branch and open a pull request. The Gallery checks workflow runs on pull requests and pushes to main. Deployments remain separate from CI; no Cloudflare credentials are required for tests. The archived Orchard reference is excluded from the public gallery and its CI suite.

## Interaction studies

ElasticDrawer, FluidReorderGrid, SpatialMinimap, AdaptiveCursor and ChartMorph
are exported from InteractionStudies.tsx. They use caller-owned state, content
and callbacks. See public/library/interaction-studies.md. Their browser suite
covers real pointer gestures, keyboard controls, continuity, shared geometry,
mobile widths and reduced-motion behavior.

## Advanced interactions

The next five specimens add native contextual selection actions, an elastic
dual-thumb range, variable-font proximity, synchronized timeline zoom, and
directional navigation. See public/library/advanced-interactions.md.

## Physical interface studies

Eight additional interactive React components are exported from PhysicalStudies.tsx.
They use controlled data, pointer capture, stable identities, shared-layout motion,
a damped wave simulation and a deterministic pixel mask. See
public/library/physical-studies.md and scripts/physical-studies-test.mjs.

## Signature interactions

Eight additional studies demonstrate workspace docking, focus lens,
obstacle-aware connectors, velocity handoff, ink fitting, relief lighting,
particle typography and temporal comparison. The shared DataReadout popover
keeps chart inspection compact and attached to the data. See
public/library/signature-studies.md and scripts/signature-studies-test.mjs.

## Product interactions

Six controlled React studies: query composition, hierarchical drag tree,
constraint-aware split panes, timeline editing, advanced data table and
transactional undo. See public/library/product-interactions.md for interfaces,
constraints and keyboard behavior.

## Headless motion hooks

Open `/hooks/` in the gallery for interactive examples, keyboard controls,
copyable source and an API reference. The
[hook guide](public/library/hooks/README.md) maps the supported mechanics to
their entry points. Copy the files listed for your hook in
[the source registry](public/library/registry.json) into a React 19 project
and keep their relative paths.

The bounded motion checks run in Bun 1.4 with Happy DOM and React DOM.
After installing the locked site dependencies, install the optional local
test tools without updating the lock:

```sh
npm install --no-save happy-dom@20.11.6 typescript@5.9.3
npm run test:motion
npm run check:motion
npm run bench:motion
```

They exercise the copied source and first-party consumers, check the subpath
bundles, and measure JS work against an injected clock. Run
`bun scripts/motion-distribution-test.ts --dist` after `npm run build`
to also check the built docs routes and source files. The existing gallery
browser suite covers native layout and real pointer behavior.
