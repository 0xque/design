# Querencia: command menu stack lab

One real interaction, two implementations. Baseline: Querencia's [current main at 2b348bc](https://github.com/0xque/design/tree/2b348bcc8d2e4ac0ae4100c46f3defffdb64e1ef), with its exact command implementation and tokens. Candidate: adapted official shadcn/ui Dialog and Command sources, Radix Dialog, cmdk, and GSAP choreography. Neither production pages nor the spring solver are changed.

## Run the review ZIP

Unzip, then run `python3 -m http.server 4197 --directory dist`. Open [localhost:4197](http://localhost:4197), click **Open both**, then try typing a query, moving with the arrow keys, selecting, and dismissing. The preview works offline. The keyboard's default focus goes to the last one opened; click in either search field to switch.

## Build independently

Use Node 22.12 or later. This directory is an isolated package, not an addition to the site's client dependencies. If used directly from the design repository draft branch, copy the baseline files first:

```sh
mkdir -p src/baseline
[ -f src/baseline/SelectedCraftStudies.tsx ] || cp ../../src/library/{SelectedCraftStudies.tsx,Icon.tsx,selected-craft-studies.css,tokens.css} src/baseline/
npm install
```

To test the candidate's motion, put the separately licensed official [GSAP 3.13.0 core script](https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js) in `public/gsap-3.13.0.min.js`. Without it the command palette still works, but no entrance or exit motion runs. Then `npm run build`. With the preview server running, run `CHROME_PATH=/path/to/chromium npm run verify` to exercise the browser tests.

## Results and recommendation

- Both variants accept 5 matching actions, search and empty state, Arrow/Enter, close button, Esc, focus return, and backdrop clicks. The candidate was also tested with touch and reduced motion at 390 px.
- Same palette, icon set and layout. The candidate keeps GSAP out of keyboard, search and focus handling. It uses a 190 ms entrance and a 110 ms dismissal; neither tween runs with reduced motion.
- The measured split preview added **57,127 bytes gzip of JavaScript** over the baseline's unique JavaScript and **28,277 bytes gzip** of that increment was standalone GSAP. Shared React and shell assets, CSS, fonts and caching are not part of that figure.
- Adopt shadcn selectively for accessibility-heavy primitives when it removes more code than it costs. Keep the existing Querencia visual tokens. Use GSAP where richer sequencing actually pays off; leave gesture physics, spring retargeting and the shared spring solver alone. A simple command palette does not need GSAP in production.
- The experiment is not a browser/device performance benchmark or a full replatform. It was tested in Chromium; production hosting was not modified. Before considering a public reusable GSAP foundation, review the [Webflow terms](https://webflow.com/legal/product-terms) alongside the library's AGPL license. The draft contains no GSAP binary or production dependency.
