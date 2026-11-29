# Website inputs and navigation

Three standalone React and TypeScript components. Copy WebsiteInputs.tsx and
website-inputs.css. React and Motion are required; no new runtime dependency.
All accept className/style and inherit the gallery semantic theme tokens.

- SectionNavigator takes section IDs and labels (optional depth), an optional
  scrollRoot element, an offset and optional onNavigate override. It measures
  existing headings, coalesces scroll reads with requestAnimationFrame, and
  moves a single active marker. Native anchor links work on ordinary pages;
  custom scroll roots scroll within their container. The gallery specimen
  links to the actual gallery disciplines, not a separate article mockup.
- IntelligentInputField takes controlled text, suggestions with stable IDs,
  onValueChange and optional onSelect, filter, validator and validation copy.
  It supports arrow keys, Enter, Escape, touch and focus; validation runs on
  blur/confirmation. Suggestions and validation are supplied by the caller,
  not an AI or remote availability service.
- InlineEdit takes controlled text, onSave and an optional validator. Click
  to edit, Enter/check saves, Escape/cancel restores the prior value. The
  control stays the same height and restores keyboard focus when editing ends.

Reduced-motion preferences disable decorative transitions. Caller data and
validation are the source of truth.
