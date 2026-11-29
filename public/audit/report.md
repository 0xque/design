# Querencia design library — source audit

**Repository:** [jeremy341/Parallax](https://github.com/jeremy341/Parallax)  
**Main:** `1443d9bcce81b03a711cac7e285be2743956c2eb`  
**Motion contribution:** [PR #9](https://github.com/jeremy341/Parallax/pull/9), `c45a02d67af616a5a142509ca89994dd43317bfe`  

## 1. Audit scope

The main tree contains 639 tracked paths. The audit scanned 304 tracked UI/source files across main and the PR #9 changes. The inventory below is source-based, not a claim that every helper is rendered on every page. Values are extracted lexically, with exact file provenance; dynamic styles, CSS cascade and arbitrary Tailwind utility resolution require computed-style inspection. Backend logic was inventoried via the tree but is not a design-token source.

| Source family | Files scanned |
|---|---:|
| Archived prototypes | 2 |
| Atoms and molecules | 10 |
| Brand assets | 9 |
| Browser extension | 11 |
| Chart library | 129 |
| Dashboard, settings, analytics | 47 |
| Documentation | 9 |
| Marketing and app pages | 45 |
| Server-rendered UI | 32 |
| Supporting source | 10 |

### Raw evidence

| Category | Distinct extracted candidates |
|---|---:|
| breakpoint | 21 |
| color | 232 |
| color literal | 215 |
| css custom property | 342 |
| elevation | 16 |
| font family | 19 |
| font shorthand | 48 |
| font size | 36 |
| font weight | 14 |
| layout | 273 |
| line height | 16 |
| motion | 41 |
| radius | 26 |
| spacing | 252 |
| utility candidate | 431 |

Complete machine-readable evidence: [raw.json](/audit/raw.json), [inventory.json](/audit/inventory.json), [contrast.json](/audit/contrast.json). The inventory enumerates each UI asset candidate, exports where statically visible, and source paths. Main and PR #9 variants are listed separately.

## 2. Normalization and visual debt

| Evidence | Decision | Reason |
|---|---|---|
| Landing: #09090b, #18181e, #212129, #2a2a34; docs: #131318, #1b1b21, #26262f; public: #111116, #24242d | Use four modern surface roles. Alias the near-duplicate docs/public surfaces to section, card or popover when migrating. | Avoid separate grays per page. Do not overwrite upstream CSS. |
| Main dim #b0b0ba, docs #a9a9b3; main subtle #96969f, docs #8d8d97 | Secondary #b0b0ba; tertiary #96969f | Higher-contrast pair retained. |
| Hairlines white .08/.09, strong .18; public #36363f | Default .09, strong .18; separate accessible control outline | Hairlines are decorative, not the only way to identify a control. |
| Control fills .06/.07, hover .08/.10/.11/.12, selected .10/.14 | Fill .06, hover .10, selected .14 | Consolidated state contrast. |
| Radius 9/10/12/14/18/22px and 999px | 8/12/16/20/full | Proposed reduction; 4px grid with full retained. |
| Padding 10/12/13/14/16/18/22/24px | 4px multiples for reusable primitives; retain original geometry in case study | Optical alignment exceptions (1px lines, plot coordinates, 7px markers) are not spacing tokens. |
| Main Plus Jakarta Sans + Geist Mono; Bricolage preview font; legacy Funnel Sans/Display | Modern sans + mono defaults; archived/legacy families documented separately | Current main is the authoritative modern family. |
| Public online #6ee7c8 and bad #ffadbd; amber #ffc857 is counted time | Success/error based on observed semantic colors; amber warning and cyan info are **proposed aliases**, not a claim about Parallax semantics. | Separate semantic roles from data colors so they can be overridden independently. |
| Earlier Register proposal, server legacy indigo, extension indigo | Do not mix into modern defaults; retain their independent evidence and theme history | Distinct design generations. |

## 3. Foundations

### Color roles

| Token | Default | Source / decision |
|---|---|---|
| `--color-surface-canvas` | `#09090b` | Modern landing / dashboard palette |
| `--color-surface-section` | `#18181e` | Modern landing / dashboard palette |
| `--color-surface-card` | `#212129` | Modern landing / dashboard palette |
| `--color-surface-popover` | `#2a2a34` | Modern landing / dashboard palette |
| `--color-border-default` | `rgb(255 255 255 / .09)` | Modern landing / dashboard palette |
| `--color-border-strong` | `rgb(255 255 255 / .18)` | Modern landing / dashboard palette |
| `--color-border-control` | `#96969f` | Accessibility correction using existing tertiary text color |
| `--color-text-primary` | `#f4f4f5` | Modern landing / dashboard palette |
| `--color-text-secondary` | `#b0b0ba` | Modern landing / dashboard palette |
| `--color-text-tertiary` | `#96969f` | Modern landing / dashboard palette |
| `--color-action-primary` | `#f4f4f5` | Modern landing / dashboard palette |
| `--color-action-on-primary` | `#09090b` | Modern landing / dashboard palette |
| `--color-action-hover` | `#fff` | Modern landing / dashboard palette |
| `--color-brand-primary` | `#3ecbf5` | Modern landing / dashboard palette |
| `--color-brand-secondary` | `#ff4f9f` | Modern landing / dashboard palette |
| `--color-data-tertiary` | `#ffc857` | Modern landing / dashboard palette |
| `--color-status-success` | `#6ee7c8` | Public CSS --online |
| `--color-status-warning` | `#ffc857` | Proposed semantic alias of existing counted color |
| `--color-status-error` | `#ffadbd` | Public CSS --bad |
| `--color-status-info` | `#3ecbf5` | Proposed semantic alias of existing accent |
| `--color-focus` | `#f4f4f5` | Modern landing / dashboard palette |
| `--color-control-fill` | `rgb(255 255 255 / .06)` | Modern landing / dashboard palette |
| `--color-control-hover` | `rgb(255 255 255 / .10)` | Modern landing / dashboard palette |
| `--color-control-selected` | `rgb(255 255 255 / .14)` | Modern landing / dashboard palette |

### Typography, spacing, shape and elevation

| Token | Default |
|---|---|
| `--font-family-sans` | `"Plus Jakarta Sans Variable", system-ui, sans-serif` |
| `--font-family-mono` | `"Geist Mono", ui-monospace, monospace` |
| `--font-family-display` | `var(--font-family-sans)` |
| `--font-size-display` | `clamp(32px, 4.8vw, 52px)` |
| `--font-size-h1` | `32px` |
| `--font-size-h2` | `24px` |
| `--font-size-h3` | `20px` |
| `--font-size-h4` | `16px` |
| `--font-size-body-lg` | `18px` |
| `--font-size-body-md` | `14px` |
| `--font-size-caption` | `12px` |
| `--font-size-label` | `12px` |
| `--font-weight-regular` | `450` |
| `--font-weight-medium` | `550` |
| `--font-weight-semibold` | `650` |
| `--font-weight-bold` | `700` |
| `--line-height-heading` | `1.15` |
| `--line-height-body` | `1.55` |
| `--line-height-label` | `1.4` |
| `--space-1` | `4px` |
| `--space-2` | `8px` |
| `--space-3` | `12px` |
| `--space-4` | `16px` |
| `--space-5` | `20px` |
| `--space-6` | `24px` |
| `--space-8` | `32px` |
| `--space-10` | `40px` |
| `--space-12` | `48px` |
| `--space-16` | `64px` |
| `--container-content` | `672px` |
| `--container-page` | `1280px` |
| `--radius-sm` | `8px` |
| `--radius-md` | `12px` |
| `--radius-lg` | `16px` |
| `--radius-xl` | `20px` |
| `--radius-full` | `999px` |
| `--elevation-none` | `none` |
| `--elevation-raised` | `0 0 0 1px var(--color-border-default), 0 1px 2px rgb(0 0 0 / .4)` |
| `--elevation-floating` | `inset 0 .5px 0 rgb(255 255 255 / .14), 0 0 0 1px var(--color-border-default), 0 4px 12px rgb(0 0 0 / .35), 0 12px 32px rgb(0 0 0 / .45)` |
| `--motion-fast` | `120ms` |
| `--motion-pop` | `250ms` |
| `--motion-morph` | `420ms` |
| `--motion-settle` | `520ms` |
| `--ease-enter` | `cubic-bezier(.22, 1, .36, 1)` |
| `--ease-settle` | `cubic-bezier(.23, 1, .32, 1)` |
| `--control-height-sm` | `28px` |
| `--control-height-md` | `32px` |
| `--control-height-lg` | `40px` |

**Breakpoints:** 640px controls / coarse pointers, 500px morph container, 680px review layout, 700px settings, 901px overview layout, 50rem docs sidebar. Preserve component-specific layout thresholds rather than pretending they share one breakpoint. Main landing content 1280px, public content 1160px, docs measure 42rem. Library defaults select 1280px and 672px.

## 4. Component inventory and specifications

The registry exports React primitives with scoped CSS and independently overridable semantic tokens. Original Bklit chart files are retained under their upstream structure, and the original Parallax example remains separate. The following is the normalized component-family specification; the JSON inventory contains all source candidates.

| Family | Anatomy / variants | States & accessibility | Token mapping |
|---|---|---|---|
| Button (atom) | Label, optional icon/child; primary / secondary / ghost; sm/md/lg | Default, hover, pressed, focus-visible, disabled; native button | action-primary/on-primary, control-fill/hover, radius-md, space-3, control-height-* |
| TextField (atom/molecule) | Label, input, optional helper and error | Focus, filled, invalid, disabled; describedby + aria-invalid | text-primary/secondary, control-fill, border-control, status-error, radius-md |
| Select (atom) | Label, native select, choices | Default/open, focus, disabled, native keyboard | control-fill, border-control, text-primary, radius-md |
| Checkbox (atom) | Native checkbox and visible label | Checked/unchecked, focus, disabled | action-primary, text-primary, space-2 |
| Status (atom) | Mark and visible status text; success/warning/error/info | Text remains visible without colour | status-* + text-primary, space-2 |
| Segmented (molecule) | Group of labelled controls; one pressed | Hover, pressed, focus; aria-pressed | control-fill/selected, radius-full, space-3 |
| Surface / widget (molecule) | Header title, optional description/action, content | Responsive, no tooltip clipping | surface-card, elevation-raised, radius-xl, space-4 |
| Stat (molecule) | Label, optional marker, value, optional note | Long labels and unknown values are text | text-primary/secondary, surface-card, radius-lg, space-4, tabular numerals |
| Empty / Skeleton (molecule) | Title/helper or loading shape | No fake zero; skeleton aria-hidden, parent status; reduced motion static | control-fill, radius-lg, space-4/5 |
| Modal (extension) | Labelled native dialog with title/content/close | Native focus trap, Escape, close. Generalizes the source date-picker dialog pattern; not an existing identical modal. | surface-popover, border-strong, elevation-floating, radius-xl, space-6 |
| DataTable (reusable) | Caption, headers, rows, sortable column | Hover, sorted state, dense/standard; aria-sort | text-primary/secondary, border-default, control-fill, 8px cell spacing |
| MultiSelect / DateRange (reusable) | Trigger, filter/search, choices or presets/calendar | Native keyboard, Escape, focus restore, selected states | surface-popover, control-fill, elevation-floating, radius-lg |
| Bar / area / pie / heatmap (upstream Bklit) | Series, axes, legend, tooltip, optional loading | Loading, ready, hover, selection; use text alternatives; demo supports reduced motion | chart-* variables in app.css; explicit series colors |
| MorphTimeline (organism) | Configurable blocks, destination intervals, lanes, guide, ruler, header and readout | Closed, intermediate, open; click/scroll, drag, keyboard, reduced motion discrete | surface-canvas, border-default/strong, text-primary/secondary, brand/data colors configurable |
| WordmarkReveal (motion) | Text, clip, softened trail mask, arbitrary SVG overlay | Fine pointer only; leave fade; static on touch/reduced motion | text-primary, surface-card, caller artwork |
| Marquee (motion) | Measured rows, repeated noninteractive items, edge fade, pause | Running, hovered/paused, reduced motion wrapped | surface-card, border-default, radius-sm, data-configurable duration/gap |
| SplitLayers (motion) | Two SVG layers in stationary viewbox | Pointer offset, reset, reduced motion | Caller artwork, ease-settle, travel |
| Navigation / footer / install / settings / review (patterns) | Header, navigation links, form groups, sections, tables, action groups | Current page, focus, errors, responsive wrap | Navigation is reusable; other full product layouts remain inventory examples, not standalone exported components yet |
| Breakdown (molecule) | Proportional bar and labelled legend | Hover, focus, pressed, Escape; textual values | surface-popover, control-hover, text-primary/secondary |
| WaveDivider (motion) | Two masked wave layers, top or bottom | Continuous, paused, reduced motion | Caller fill/tint, configurable duration |
| Icon (atom) | Named 16px line icon | Decorative inside labelled action | currentColor, 1.5px stroke |

## 5. Accessibility

Measured contrast ratios use WCAG relative luminance and solid colors (or white composited over the stated card for borders). These are targeted palette checks, not a complete WCAG conformance audit.

| Pair | Ratio | Threshold | Result |
|---|---:|---:|---|
| Main text on canvas | 18.10:1 | 4.5:1 | Pass |
| Muted text on card | 7.43:1 | 4.5:1 | Pass |
| Subtle text on elevated card | 4.84:1 | 4.5:1 | Pass |
| Docs muted text on docs card | 5.21:1 | 4.5:1 | Pass |
| Primary action text | 18.10:1 | 4.5:1 | Pass |
| Public online text on canvas | 13.19:1 | 4.5:1 | Pass |
| Public error text on canvas | 11.33:1 | 4.5:1 | Pass |
| Legacy online text on white | 3.19:1 | 4.5:1 | Review |
| Legacy muted text on light paper | 6.76:1 | 4.5:1 | Pass |
| Cyan on canvas | 10.48:1 | 4.5:1 | Pass |
| Magenta on canvas | 6.51:1 | 4.5:1 | Pass |
| White border at 9% on card | 1.31:1 | 3.0:1 | Review |
| White border at 18% on card | 1.79:1 | 3.0:1 | Review |
| Proposed accessible control border on canvas | 6.78:1 | 3.0:1 | Pass |

- Low-contrast hairlines are retained for decoration. Reusable inputs use the existing tertiary gray for identifiable control boundaries. In the legacy light theme, online green as text needs darkening; this library uses the modern public green on dark surfaces instead. Do not use amber or magenta to rank people.
- Use text labels alongside colors, especially data lanes, error messages and status indicators. Never make an animated transformation the only way to access content.
- Keep pointer-only effects decorative. Respect reduced motion, native focus, 320px layouts and zoom. Provide chart text/table alternatives. Disabled controls may use reduced contrast but must be recognizably disabled.
- Do use the primary button for the single next action; don't use decorative data accents for generic action emphasis.
- Do associate inputs with visible labels and inline errors; don't rely on placeholder text.
- Do expose actual values and label synthetic data; don't present fabricated activity as measured evidence.
- Do use a morph when identity continues across states; don't morph unrelated UI for decoration.

## 6. Reuse and license

AGPL-3.0 per upstream credits. Retain LICENSE and upstream notices, including the chart pattern license. The exact source snapshot for original motion is the PR #9 commit above. The public source archive contains the reusable source, build configuration and original specimens. Components are source modules, not an npm-published package. Chart components use React, Tailwind, Motion, D3 and their package dependencies; standalone motion/primitive components use React + scoped CSS.

## 7. CSS custom properties

Download [tokens.css](/library/tokens.css) and [tokens.json](/library/tokens.json). The CSS is ready to paste and override per component root.

```css
/* Semantic defaults from Parallax main, with explicit normalization of near duplicates.
   Tokens are scoped to an individual root or inherited from :root. */
:root, .q-theme {
  --color-surface-canvas: #09090b;
  --color-surface-section: #18181e;
  --color-surface-card: #212129;
  --color-surface-popover: #2a2a34;
  --color-border-default: rgb(255 255 255 / .09);
  --color-border-strong: rgb(255 255 255 / .18);
  --color-border-control: #96969f;
  --color-text-primary: #f4f4f5;
  --color-text-secondary: #b0b0ba;
  --color-text-tertiary: #96969f;
  --color-action-primary: #f4f4f5;
  --color-action-on-primary: #09090b;
  --color-action-hover: #fff;
  --color-brand-primary: #3ecbf5;
  --color-brand-secondary: #ff4f9f;
  --color-data-tertiary: #ffc857;
  --color-status-success: #6ee7c8;
  --color-status-warning: #ffc857;
  --color-status-error: #ffadbd;
  --color-status-info: #3ecbf5;
  --color-focus: #f4f4f5;
  --color-control-fill: rgb(255 255 255 / .06);
  --color-control-hover: rgb(255 255 255 / .10);
  --color-control-selected: rgb(255 255 255 / .14);
  --font-family-sans: "Plus Jakarta Sans Variable", system-ui, sans-serif;
  --font-family-mono: "Geist Mono", ui-monospace, monospace;
  --font-family-display: var(--font-family-sans);
  --font-size-display: clamp(32px, 4.8vw, 52px);
  --font-size-h1: 32px;
  --font-size-h2: 24px;
  --font-size-h3: 20px;
  --font-size-h4: 16px;
  --font-size-body-lg: 18px;
  --font-size-body-md: 14px;
  --font-size-caption: 12px;
  --font-size-label: 12px;
  --font-weight-regular: 450;
  --font-weight-medium: 550;
  --font-weight-semibold: 650;
  --font-weight-bold: 700;
  --line-height-heading: 1.15;
  --line-height-body: 1.55;
  --line-height-label: 1.4;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --container-content: 672px;
  --container-page: 1280px;
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;
  --radius-full: 999px;
  --elevation-none: none;
  --elevation-raised: 0 0 0 1px var(--color-border-default), 0 1px 2px rgb(0 0 0 / .4);
  --elevation-floating: inset 0 .5px 0 rgb(255 255 255 / .14), 0 0 0 1px var(--color-border-default), 0 4px 12px rgb(0 0 0 / .35), 0 12px 32px rgb(0 0 0 / .45);
  --motion-fast: 120ms;
  --motion-pop: 250ms;
  --motion-morph: 420ms;
  --motion-settle: 520ms;
  --ease-enter: cubic-bezier(.22, 1, .36, 1);
  --ease-settle: cubic-bezier(.23, 1, .32, 1);
  --control-height-sm: 28px;
  --control-height-md: 32px;
  --control-height-lg: 40px;
}
@media (max-width: 640px), (pointer: coarse) {
  :root, .q-theme {
    --control-height-sm: 40px;
    --control-height-md: 40px;
    --control-height-lg: 44px;
  }
}
```
