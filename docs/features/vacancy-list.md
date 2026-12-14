# Vacancy list

The `/` route: search, filters, the result list and pagination. How the code is written is
`docs/agents/coding-standards/`; this doc is what the feature does.

**Status: partly built** — list and card built (stage 4); filters and URL (5) and pagination (6) specified.

Figma: list desktop `91:292`, mobile `91:315`, field placeholders and labels in `91:516`
(`docs/design.md` → Figma).

## URL

The list params, all optional (`url-state.md` holds how any URL state is parsed and written):

| Param | Value | Absent means |
| --- | --- | --- |
| `q` | trimmed text, matched against title and company name | no search |
| `city` | an `id` from `GET /cities` | any city |
| `salaryFrom` | integer ≥ 0, digits only; vacancies without a salary drop out | any salary |
| `remote` | `1` | remote or not |
| `page` | integer ≥ 1 | `1` |

- **Invalid values are dropped**: `page=abc`, `salaryFrom=-1`, `remote=maybe`, and `city=999` — an
  id the cities list lacks, so it is checked once the cities have loaded.
- **A page past the last is valid** and renders "Такої сторінки немає" with a link to page 1.
- **Any filter change resets `page`.**

## Filters

- **Applied on submit only** — "Знайти" or Enter, the same for every field, city and remote
  included. The form is a draft of the URL.
- **Search**: `type="search"`.
- **City**: a styled native `<select>`, first option "all cities", the rest from `GET /cities`.
- **Salary**: `type="text"` + `inputMode="numeric"`, digits only, at most 7, grouped with spaces
  while typing ("25 000"), written to the URL as a plain number.
- **Remote**: a styled native checkbox.
- **Layout**: stacked below `sm:`, a 2×2 grid from `sm:` to `lg:`, one row from `lg:`.

## List

- **Title**: the result count, "Знайдено 1 вакансію / 3 вакансії / 40 вакансій"
  (`Intl.PluralRules('uk')`). `document.title` follows the page.
- **10 per page, newest first** — the API's order; the client never re-sorts.
- **First load**: skeleton cards.
- **A later change** keeps the previous page on screen, dimmed to 70%, `aria-busy`, hearts
  disabled until the new page lands; after a page change the view scrolls to the top of the list.
- **Empty**: "Нічого не знайдено", a hint, and "Скинути фільтри" linking to `/`.
- **Error**: a message and "Спробувати ще раз".
- **Prefetch**: hovering or focusing a card prefetches its details; the next page is prefetched.

## Card

- **Whole card clickable** through the title's stretched link; the heart sits above it. One tab
  stop for the link, one for the heart. The link passes `state: { fromList: true }`
  (`vacancy-details.md` → Back link).
- **Layout**: mobile below `md:`, desktop from it. Radius `rounded-card-mobile` below `md:`,
  `rounded-card` from it.
- **Title**: at most 2 lines (`line-clamp-2`), full text in `title`. Badges wrap below it when they
  do not fit beside it.
- **Badges**: hot (`isHot`) — the mock's badge, `--color-hot` on `--color-hot-soft`, text in
  `91:516`. Closed (`isClosed`) — "Вакансію закрито", `--color-closed` on `--color-closed-soft`;
  title and salary turn `--color-muted`, the logo drops to 70% opacity; still clickable, the heart
  still works.
- **Tags**: one row; what does not fit collapses into a "+N" chip. The first tag always shows,
  truncated when it alone is wider than the row.
- **Logo**: 56×56 (48×48 below `md:`), white, 1px `--color-divider` border, `object-fit: contain`
  because the API sends non-square logos (`200x80`); `<img loading="lazy" alt="">`. `null` or a load error renders the company's first letter on `--color-logo-1…6`, picked
  by a stable hash of the company name.
- **Salary**: "25 000 – 35 000 грн", "від 25 000 грн", "до 35 000 грн"; none → no row.
- **Location**: "Київ · Віддалено", "Київ", "Віддалено"; neither → no row.
- **Date**: "щойно", "N хвилин тому", "N годин тому", "вчора" (previous calendar day and at least
  24 hours ago), "N днів тому" up to 7 days, then "28 листопада" (+ year when it differs).
  `<time dateTime>` with the full date in `title`. Calendar days count in `Europe/Kyiv` whatever
  the browser's zone; the formatter takes `now` so tests pin it.
- **Hover**: the border darkens to `--color-ink` at 30% with a soft shadow; the title underlines.

## Pagination

- **Links**, not buttons — `?page=3` with the other params kept.
- **Range**: `1 … [6] … 40` below `md:`, `1 … 4 5 [6] 7 8 … 40` from it.
- **Edges**: the arrow at the first or last page is `aria-disabled`. One page → no pagination.
- `<nav aria-label="Пагінація">`, the current page `aria-current="page"`.

## Copy

| Where | Text |
| --- | --- |
| Page title | "Вакансії" |
| Result count | "Знайдено 1 вакансію / 3 вакансії / 40 вакансій" |
| Search button | "Знайти" |
| Empty result | "Нічого не знайдено", a hint, button "Скинути фільтри" |
| Page past the last | "Такої сторінки немає", link to page 1 |
| List error | a message and "Спробувати ще раз" |
| Pagination landmark | `aria-label="Пагінація"` |
