# Premium website controls

Copy PremiumControls.tsx and premium-controls.css; React, React DOM and Motion
are already dependencies. Every control accepts className/style, and the
--pc-* semantic palette adapts to the inherited color scheme.

- PasswordRequirements: controlled value, onValueChange, caller-supplied
  rules with stable IDs and pure test functions. Checklist progress measures
  configured policy compliance, not password strength. Use a real server-side
  password policy and secure submission in production. The gallery is a local
  example only; do not enter actual credentials. No network or persistence.
- IntentAwareSubmenu: items with IDs, labels, optional icons, shortcuts,
  separators, disabled states and one level of children; onAction receives
  the chosen ID. Shortcuts are display labels, not global hotkeys. Optional
  initialSubmenu and intentDelay. A diagonal pointer corridor delays
  accidental switching; the panel follows the active row. Enter/Right open
  children, arrow keys navigate, Escape/Left return. Narrow hosts display a
  single menu with Back. The gallery reports sample actions locally.
- InlineLinkPreview: href, link children, caller-supplied preview title,
  description, site and optional image/visual. Native anchor navigation is
  retained. Hover/focus opens the preview; Escape/outside pointer dismisses.
  Optional boundaryRef confines positioning. Metadata is not fetched or
  scraped. Caller-supplied images can load when the preview opens; touch
  follows the link normally.

Reduced motion disables nonessential transitions.
