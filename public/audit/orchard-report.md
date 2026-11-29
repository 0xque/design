# Orchard design-system extraction

Source: https://github.com/hackclub/orchard at `57787ae019484f48281d6ae844c9608f6782d6bb`. License AGPL-3.0-only. This is a source audit, not an exhaustive DOM or accessibility audit.

## Inventory

| Family | Source files |
|---|---:|
| Documentation components | 13 |
| Documentation overrides | 10 |
| Application components | 224 |
| Patterns | 32 |
| Primitives | 117 |
| Landing components | 27 |

Native gallery: 34 specimen groups. The official graft-kit sync produced 98 Svelte files; other components and product-specific screens are preserved as reference source, not all standalone demos.

## Foundations

Orchard already has a generated scale system and semantic token layer. Preserve their separation, rather than collapsing intentional steps or mixing these palettes with Parallax and REPRO.

| Role | Upstream tokens |
|---|---|
| Surfaces | bg-app, bg-sheet, bg-surface, bg-raised, bg-sunken, bg-hover, bg-active |
| Text | text-default, text-muted, text-faint, text-link, text-on-accent |
| Action | accent, accent-hover, accent-subtle, focus-ring |
| Status | status-success, status-error, status-warning, status-info plus solid/bg/border variants |
| Shape | radius-control 10px, radius-card 14px, radius-panel 18px, radius-widget 22px, radius-sheet 28px |
| Typography | Allo (ROND axis), JetBrains Mono; weights 450, 550, 650, 800 |
| Spacing | 4px base grid, with 2px optical exception |
| Elevation | shadow-raised, shadow-floating, shadow-overlay, material-glass |
| Motion | snap, pop, settle, glide, press, bouncy, morph, cinematic |

Full original role declarations: /library/orchard-tokens.css and /library/orchard-tokens.json. The latter retains each declaration's exact path and line. Raw lexical evidence covers 891 frontend, landing and documentation source files.

## Contrast spot checks

WCAG relative luminance computed on the literal hex pairs in generated scales.css (normal text target 4.5:1). Derived, translucent and state-specific colors require rendered inspection.

| Selector | Foreground / background | Ratio | AA |
|---|---|---:|---|
| :root | --neutral-10 (#221e1e) / --neutral-surface (#fffafa) | 15.96:1 | Pass |
| :root | --neutral-9 (#594f50) / --neutral-surface (#fffafa) | 7.64:1 | Pass |
| :root | --neutral-8 (#877c7c) / --neutral-surface (#fffafa) | 3.90:1 | Review |
| :root | --accent-contrast (#ffffff) / --accent-7 (#df3047) | 4.51:1 | Pass |
| :root | --red-9 (#b1282b) / --red-2 (#f8edec) | 5.71:1 | Pass |
| :root | --green-9 (#237542) / --green-2 (#def8e3) | 5.05:1 | Pass |
| :root | --amber-9 (#815b1e) / --amber-2 (#f8efe2) | 5.35:1 | Pass |
| :root | --blue-9 (#1f63b1) / --blue-2 (#ebf1f8) | 5.31:1 | Pass |
| :root.dark | --neutral-10 (#f2ecec) / --neutral-surface (#1c1111) | 15.81:1 | Pass |
| :root.dark | --neutral-9 (#a19594) / --neutral-surface (#1c1111) | 6.37:1 | Pass |
| :root.dark | --neutral-8 (#837475) / --neutral-surface (#1c1111) | 4.15:1 | Review |
| :root.dark | --accent-contrast (#1b1414) / --accent-7 (#eb4b58) | 4.91:1 | Pass |
| :root.dark | --red-9 (#eaaca6) / --red-2 (#331917) | 8.47:1 | Pass |
| :root.dark | --green-9 (#74d791) / --green-2 (#18251b) | 9.00:1 | Pass |
| :root.dark | --amber-9 (#e7b36a) / --amber-2 (#282016) | 8.45:1 | Pass |
| :root.dark | --blue-9 (#a1c0e9) / --blue-2 (#162232) | 8.58:1 | Pass |

For any failing pair, use a stronger existing text step or the generated accessible solid/foreground pair, and recheck on the final surface. Do not treat color alone as a status label. No silent changes to upstream theme colors were made.

## Scope and adaptations

- The UI and pattern source files are preserved at the pinned revision. The preview uses the native Svelte components and isolated fixture data, with mock API and navigation shims. No real deployments, secrets or account operations are performed.
- Landing and documentation sources are archived; not every full page has a live demo. Font names are retained, but preview uses system fallbacks and no font binaries are redistributed.
- Source archive includes the original components, native preview implementation, generated graft kit, license, lockfile and evidence. Upstream code remains AGPL-3.0-only.
