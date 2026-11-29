# Motion patterns

Seven unbranded React/TypeScript components, inspired by interaction concepts observed in Orchard. Independently implemented; no imported Orchard application code, logos, images, font files or network services are needed.

Requires React 19 and Motion. Copy MotionPatterns.tsx and motion-patterns.css into your project.

| Component | Caller-owned props |
|---|---|
| LiquidMenu | label, items (id, label, description, icon, disabled), onSelect, align |
| ActivityIsland | activities (id, title, detail, progress, status, icon), onDismiss, onSelect, label, emptyLabel, closeOnOutside |
| RollingNumber | value, format, label, digitHeight |
| SpotlightSearch | items, onSelect, placeholder, label, emptyLabel, maxResults, triggerLabel |
| NotificationStack | items, onDismiss, label, emptyLabel |
| SpringTabs | items, value, onChange, label |
| StaggeredText | text, play (increment to replay), distance, stagger |

Each component accepts className and style. Override its CSS variables through the style prop (PatternTheme). No root theme required.

    <LiquidMenu
      label="Insert"
      items={[{ id: "text", label: "Text" }, { id: "image", label: "Image" }]}
      onSelect={(id) => setSelected(id)}
      style={{ "--mp-accent": "#202020", "--mp-on-accent": "#ffffff",
               "--mp-surface": "#ffffff", "--mp-ink": "#202020",
               "--mp-muted": "#666666", "--mp-border": "#00000020" }}
    />

Components do not implement backend operations. For example, ActivityIsland accepts progress and completion from the caller. SpotlightSearch filters caller-supplied items and calls onSelect; it does not navigate on its own.

Reduced-motion preferences are respected, keyboard interactions included, and the sample content is separate in src/design/NeutralMotionGallery.tsx. The original Orchard extraction is preserved separately at /orchard/ as an upstream reference.
