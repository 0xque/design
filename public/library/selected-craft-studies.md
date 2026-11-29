# Selected craft studies

Copy `SelectedCraftStudies.tsx`, `selected-craft-studies.css` and `Icon.tsx`.
Only React is required. Import `tokens.css` or provide equivalent semantic tokens.
All six components accept `className` and `style`.

- `Brightness` takes a controlled percentage `value` and `onValueChange`. Drag
  the ruler or use arrow keys. Shift changes increments from 1 to 0.1 percent.
  Home/End select the limits. The preview applies a real CSS brightness filter;
  optional children replace its default content. It does not change device settings.
- `WheelInput` takes `{year, month, day}`, `onValueChange`, and optional min/max
  years. Months and days start at 1. Scrolling, tapping, arrows and Home/End
  select values; month/year changes clamp days to valid calendar dates.
- `ExclusionTabs` takes `items` with stable IDs, labels and content, a controlled
  selected ID, `onValueChange`, and an optional accessible `label`. Arrow keys
  and Home/End move selection and focus.
- `CopyPaste` takes named `swatches` with CSS colors and optional `onPaste`.
  Buttons use a local palette clipboard without browser permissions. Native
  copy writes the swatch name; native paste accepts matching supplied names.
  The canvas keeps the latest six swatches. Arbitrary clipboard CSS is not used.
- `HoldConfirm` takes `onConfirm`, optional `duration` in milliseconds (850 by
  default) and `label`. Hold Enter, Space or the pointer to confirm once.
  Releasing early, losing focus, pointer cancellation and hiding the document
  cancel. Press the completed button to reset. Reduced motion preserves timing.
- `CommandMenu` takes `items` with stable IDs, labels and optional icons, and
  `onSelect`. The trigger or Ctrl/Command+K while focus is within the component
  opens a native modal. Search filters, arrows move, Enter selects, Escape or
  the close button dismisses, and focus returns to the trigger.

The gallery examples are original local implementations adapted for reusable
props and the library's theme tokens. No additional catalog source is bundled.
