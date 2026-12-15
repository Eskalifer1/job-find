# Design

The design system every surface shares: the Figma frames, tokens, icons, app-wide states, the
container and the copy rule. What one surface looks like, its breakpoints and its copy are its doc
in `docs/features/`. Token values are `@theme` in `src/styles/index.css`; how classes use them is
`docs/agents/coding-standards/styling.md`.

## Figma

File key `qV5xQNqd5GBs7fa1EWAc6P`. The Figma MCP is on a small monthly call budget: **fetch one
frame per component, once**, with `get_design_context` on the node below, and write what it settles
into this doc so the next run does not fetch it again.

| Frame | Node |
| --- | --- |
| List, desktop | `91:292` |
| List, mobile | `91:315` |
| Details, desktop | `91:434` |
| Details, mobile | `91:475` |
| Base components | `91:516` |
| Icons: search, chevron-down, map-pin, arrow left/right, heart | `91:517`, `91:520`, `91:522`, `91:525` / `91:528`, `91:531` |

**Icons are `.svg` files** in `src/shared/icons/`, imported as React components through
`vite-plugin-svgr` (`./heart.svg?react`) with no `width`/`height` (sized by class); they draw with `currentColor`, the root keeps
`aria-hidden="true"`, and the control around them carries the name.

## Tokens

Every color, radius, type step and the container width in the mock is a token in `@theme`. A type step or color the mock uses and `@theme` lacks is added there, with its node id
in a CSS comment, by the change that first needs it.

## App-wide states the mock does not draw

- **Focus**: the global 2px `--color-link` ring, offset 2px.
- **Route focus**: in-app path changes move focus into the destination. Back from a vacancy opened
  from the list restores focus to its card link if present.
- **Primary button hover**: `--color-accent-hover`.
- **Input focus**: border `--color-ink`.
- **Unknown path**: "Сторінку не знайдено" and a link to the list, inside the shell; a render
  error focuses "Щось пішло не так" and offers the same link (`src/app/RootError`).

A state that belongs to one surface — a card's hover, a closed vacancy — is in its feature doc.

## Document

`index.html` preloads the self-hosted Inter Variable Cyrillic and Latin WOFF2 faces. The build uses
the same hashed URLs in the preload links and in the font CSS.

## Container

`max-w-page`, horizontal padding 16px, 40px from `md:`. Breakpoints are Tailwind's own
(`docs/agents/coding-standards/responsive.md`); where each surface changes is its feature doc.

## Copy

Ukrainian only, and every string lives in `COPY` in `src/shared/copy/`
(`docs/agents/coding-standards/layers.md` → `shared/`). Each feature doc ends with a copy table of
its surface; field placeholders and labels come from the Base components frame (`91:516`).
