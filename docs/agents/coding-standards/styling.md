# Styling conventions

How code expresses a design decision. What a surface looks like is its doc in `docs/features/`,
the shared design system `docs/design.md`; the values
are `@theme` in `src/styles/index.css`; viewports are `responsive.md`.

**Tailwind utilities in JSX are the styling mechanism.** `src/styles/index.css` holds the
`@theme` tokens and a few base rules only. `style={…}` is a Biome error (`style/noInlineStyles`).

**A color, radius, type size or container width is a token.** Write `text-ink`, `rounded-card`,
`text-card-title`, `max-w-page`; a value the mock uses that has no token yet gets one in `@theme`
and a line in `docs/design.md`, in the same edit. Arbitrary values (`text-[#1f2c47]`,
`rounded-[16px]`) are for one-off geometry only (an icon's `size-[18px]`), never for a design
color or type step.

**Type sizes are `rem` tokens** carrying their line height (`--text-card-title` +
`--text-card-title--line-height`), so text scales with the browser font size (WCAG 1.4.4).

**Motion carries `motion-safe:`** — `motion-safe:transition-colors`, never a bare `transition`.
Tailwind does not honor `prefers-reduced-motion` on its own. Held by `scripts/check-motion.sh` in
the gate.

**Focus comes from one rule and needs no class.** `:focus-visible` in `src/styles/index.css` draws
the 2px link-colored ring on everything. Write no `focus:` / `focus-visible:` ring utilities, and
never `outline-none` without a replacement. The exceptions are a stretched-link card (`components.md`) and a
`tabIndex={-1}` element that only receives focus from code, such as a page heading focused after a reset or a retry.

**Classes are combined with `cn()`** from `src/shared/lib/cn` (`clsx` + `tailwind-merge`), so a
conditional class and an override from a prop never fight. A component with more than two visual variants maps them in a `const` object
keyed by the variant.

**Dark mode is out of scope** — write no `dark:` variants (README).

**Position-dependent classes are CSS variants, not JS branches** — `first:`, `group-data-*:`
rather than a ternary choosing class strings. **Buttons get `cursor: pointer` from one base rule**
in `src/styles/index.css`, never per component.
