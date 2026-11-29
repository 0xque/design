# FileDisclosure

Copy FileDisclosure.tsx, file-disclosure.css and spring-physics.ts into your React project. No gallery-specific imports are required.

Pass filename, optional subtitle, entries ({path, detail, kind}), changes ({kind: "before" | "after", text, detail}), command and arbitrary children. The default dark surface is brand-neutral; theme="light" provides the lighter variant. Use defaultOpen for uncontrolled state, or open/onOpenChange for a controlled disclosure. A configurable spring controls the measured-height animation; interruption retains velocity. Keyboard and reduced-motion preferences are respected.

The Copy action writes the exact supplied command to the clipboard, reports success only after the write succeeds, and reports failure if clipboard access is unavailable. The file tree and diff values are caller-provided display data, not a filesystem or command runner.

Theme tokens: --q-file-surface, --q-file-edge, --q-file-ink, --q-file-quiet, --q-file-link, --q-file-inset, --q-file-raised, --q-file-radius, --q-file-before-bg, --q-file-before, --q-file-after-bg, --q-file-after.
