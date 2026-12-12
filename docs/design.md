# Design

What each surface looks like and says: the Figma frames, the states the mock leaves out, the
breakpoints and the copy. Token values are `@theme` in `src/styles/index.css`; how classes use them
is `docs/agents/coding-standards/styling.md`.

## Contents

- Figma
- Tokens
- States the mock does not draw
- Breakpoints
- Card
- Copy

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

**Icons are inline React SVG components** in `src/shared/icons/<Name>/index.tsx`, drawing with
`currentColor` and `aria-hidden="true"`; the control around them carries the name.

## Tokens

Every color, radius, type step and the container width in the mock is a token in `@theme`; read the
values there. A type step or color the mock uses and `@theme` lacks is added there, with its node id
in a CSS comment, by the change that first needs it.

- **Logo fallback palette**: `--color-logo-1` … `--color-logo-6`, picked by a stable hash of the
  company name.
- **Card radius** is `rounded-card-mobile` (20px) below `md:` and `rounded-card` (16px) from it.

## States the mock does not draw

- **Focus**: the global 2px `--color-link` ring, offset 2px.
- **Card hover**: border darkens to `--color-ink`'s 30% and a soft shadow; the title underlines.
- **Search button hover**: `--color-accent-hover`.
- **Heart hover**: a `--color-accent-soft` circle behind the icon. Pressed: filled `--color-accent`.
- **Input focus**: border `--color-ink`.
- **Closed vacancy**: badge "Вакансію закрито" (`--color-closed` on `--color-closed-soft`), title
  and salary in `--color-muted`, logo at 60% opacity; still clickable, the heart still works.
- **Hot** (`isHot`): the mock's badge, `--color-hot` on `--color-hot-soft`; its text is in frame
  `91:516`.

## Breakpoints

- **Card**: mobile layout below `md:` (768), desktop from it.
- **Filters**: stacked below `sm:` (640), a 2×2 grid from `sm:` to `lg:`, one row from `lg:` (1024).
- **Container**: `max-w-page`, horizontal padding 16px, 40px from `md:`.
- **Pagination**: `1 … [6] … 40` below `md:`, `1 … 4 5 [6] 7 8 … 40` from it.

## Card

- **Title**: at most 2 lines (`line-clamp-2`), the full text in `title`. Badges wrap below it when
  they do not fit beside it.
- **Tags**: one row; what does not fit collapses into a "+N" chip. All tags on the details page.
- **Logo**: 56×56 (48×48 below `md:`), white, 1px `--color-divider` border, `object-fit: contain`,
  because the API sends non-square logos (`200x80`). `null` or a load error renders the first
  letter of the company name on a palette color.
- **Salary**: "25 000 – 35 000 грн", "від 25 000 грн", "до 35 000 грн"; no salary → no row. The
  same on the details page.
- **Location**: "Київ · Віддалено", "Київ", "Віддалено"; neither → no row.
- **Date**: "щойно", "N хвилин тому", "N годин тому", "вчора" (previous calendar day), "N днів тому"
  up to 7 days, then "28 листопада" (+ year when it differs). `<time dateTime>` with the full date
  in `title`. The details page always shows the absolute date.

## Copy

Ukrainian only. The text below lives in `COPY` in `src/shared/copy/`
(`docs/agents/coding-standards/layers.md` → `shared/`).

| Where | Text |
| --- | --- |
| Page title | "Вакансії" |
| Result count | "Знайдено 1 вакансію / 3 вакансії / 40 вакансій" (`Intl.PluralRules('uk')`) |
| Search button | "Знайти" |
| Empty result | "Нічого не знайдено", a hint, button "Скинути фільтри" |
| Page past the last | "Такої сторінки немає", link to page 1 |
| List error | a message and "Спробувати ще раз" |
| Back link (details) | "До списку вакансій" |
| Details not found | "Вакансію не знайдено", link to the list |
| Favorite toggle (details) | "Зберегти" / "Збережено" |
| Favorite failed (toast) | "Не вдалося зберегти вакансію" |
| Pagination landmark | `aria-label="Пагінація"` |
| Demo mode banner | shown when `VITE_API_BASE_URL` is empty |

Placeholders and labels of the filter fields come from the Base components frame (`91:516`).
