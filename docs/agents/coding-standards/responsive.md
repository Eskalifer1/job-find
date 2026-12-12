# Responsive layout

How a surface adapts to the viewport. The breakpoints each surface changes at are its doc in
`docs/features/`; tokens are `styling.md`.

**Mobile-first, Tailwind's own breakpoints**: base styles are the 320px phone, `sm:` (640),
`md:` (768), `lg:` (1024) add upward. No `max-*:` variants unless a rule truly applies only below
a width.

**320px is the floor** (WCAG 1.4.10 reflow): no horizontal scroll, nothing clipped. A long word in
a title or company name breaks with `break-words`; a row that can overflow wraps.

**Targets are at least 44×44 on touch** — the heart, pagination links, the search button. A small
icon gets the size from padding, not from a bigger glyph.

**Inputs are at least 16px** on mobile, or iOS zooms the page on focus.

**Images reserve their box**: `width` and `height` on every `<img>`, so the list does not shift as
logos load.

The browser check measures all of this at 320, 768, 1024, 1279 and 1280 (`.claude/agents/browser-check.md`).
