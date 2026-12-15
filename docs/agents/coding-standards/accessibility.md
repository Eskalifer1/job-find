# Accessibility

What this project promises a keyboard and screen-reader user, and who enforces each part. How a
surface is reviewed against it is `.agents/skills/a11y-review/SKILL.md`; what a review may report at
all is `review-boundaries.md`.

**The target is WCAG 2.2 level AA**, and a finding cites its success criterion by number.

## What holds each part

**Biome holds the single-file rules.** The `a11y` recommended preset runs on every `yarn check`
(`biome.json`) — alt text, button type, valid ARIA props, click handlers on static elements. Nothing
in that set needs a doc or a review; it is red at the gate.

**Review holds what spans files or branches**, across eleven categories: semantics and structure,
accessible name, keyboard reach and focus movement, ARIA state that tracks real state, forms and
authentication, dynamic content and timing, pointer and target, page level, non-visual cues, locale
markup, and layout resilience. Which Level A and AA criterion falls under which category — and which
are held by a token or a browser instead — is `.agents/skills/a11y-review/checklist.md`, the one
place the mapping lives.

**Tokens hold contrast and focus rings.** Color and focus styling come from the `@theme` tokens and
the global `:focus-visible` rule in `src/styles/index.css` per `styling.md`, so a component cannot get them wrong by itself and neither
lint nor review checks them per use.

## What we always hold

- **Every action is reachable and operable from the keyboard alone**, in the order it reads.
- **Every interactive element and every image resolves to a name** a screen reader can speak.
- **Every state change a user triggers is announced** — loading, empty, and error regions included.
- **A live region is mounted before it has anything to say.** A `role="alert"` or `role="status"`
  element created together with its text is not a content change, and most screen readers never
  speak it; render the region empty and fill it. Empty it is `sr-only`, so it takes no space.
  One region per announcement.
- **Focus goes to what the change was about, not merely to what survived.** A control that
  disappears under the User — a dismissal, a delete — drops focus to the document body. A message
  about a field returns focus to that field; the nearest surviving ancestor is the fallback for when
  the target went with the change. Focus left on a submit button
  turns the next Enter into another write (WCAG 2.2 AA, 2.4.3).
- **Focus moved into a text field puts the caret after the value.** A field the User has never
  focused has no selection, so a bare `focus()` lands at index 0 and typing prepends; code that
  moves focus into an editable field sets the caret too.
- **A dimmed state still meets contrast.** Opacity multiplies against the background, so a value at
  60% measured 4.02:1 where the token gives 14.36:1. Dim at 70%, and **never dim a message**
  (WCAG 2.2 AA, 1.4.3).
- **Repeated controls carry what tells them apart.** Twenty icon buttons all named "Зберегти" give
  a screen-reader User no way to know which; the name includes its item ("Зберегти вакансію «…»"),
  or a visible label stays the name and the item is attached with `aria-describedby`.
- **A control carries its own state in ARIA**: a rejected input is `aria-invalid` and points at its
  message with `aria-describedby`; a control that waits for its request is `aria-busy`; an
  optimistic one already shows its new state and is not. Visual styling and a disabled attribute
  say nothing to a screen reader (WCAG 2.2 AA, 4.1.2).
- **A tooltip describes a control that keeps its own name.** The trigger carries `aria-label` or
  visible text on its own; the tooltip is `aria-describedby`, extra, and a touch User who never
  sees it loses nothing (WCAG 2.2 AA, 1.4.13). A truncated title's `title` attribute is such a
  tooltip: the full text is also in the accessible name.