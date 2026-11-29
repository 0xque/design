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
