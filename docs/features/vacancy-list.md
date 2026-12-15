# Vacancy list

The `/` route: search, filters, the result list and pagination. How the code is written is
`docs/agents/coding-standards/`; this doc is what the feature does.

**Status: built** — list, card (stage 4), filters and URL (stage 5), pagination (stage 6).

Figma: list desktop `91:292`, mobile `91:315`, field placeholders and labels in `91:516`, pagination `91:308`
(`docs/design.md` → Figma).

## URL

The list params, all optional (`url-state.md` holds how any URL state is parsed and written):

| Param | Value | Absent means |
| --- | --- | --- |
| `q` | trimmed text, matched against title and company name; the API is asked with `’` (U+2019) for any of `'`, `ʼ`, `` ` ``, `´`, `‘`, the only form its data holds | no search |
| `city` | an `id` from `GET /cities` | any city |
| `salaryFrom` | integer 0–9 999 999 (7 digits, the field's limit); vacancies without a salary drop out | any salary |
| `remote` | `1` | remote or not |
| `page` | integer ≥ 1 | `1` |

- **Invalid values are ignored, and reading them never rewrites the URL** — including `city=999`, an id the
  cities list lacks. A URL with a `city` requests the list and `GET /cities` at once; until the
  cities land or fail once, a failed list request shows the skeleton instead of its error, since
  an unknown city is a 422. Once the cities land, an unknown city is dropped from the request.
- **A page past the last is valid** and renders "Такої сторінки немає" with a link to page 1.

## Filters

- **Search applies as the User types**: the field shows each key at once, the URL follows 300 ms
  after the last one. It replaces the current history entry, so Back does not step through searches.
  `type="search"`; a × on the right while it holds text clears it at once and keeps focus in it.
  Spaces alone are no search: the field drops them and no `q` is written. The field and the URL keep
  the apostrophe as typed; `?q=кур'єр` and `?q=кур’єр` are one list, one cache entry and one request.
- **City and remote apply on change** as a new history entry, together with a search still waiting
  on its 300 ms.
- **Salary applies on "Знайти" or Enter only**, with a search still waiting. A changed salary is a
  new history entry; an unchanged one replaces the current, so a second press adds no Back step.
- **Every filter write drops the page**, even when the filters end up the same: a letter typed and
  erased, or "Знайти" with nothing changed, leads to page 1.
- **"Скинути фільтри"** sits at the right of the list title while the URL holds a valid filter (the
  row keeps 44px from `sm:`, so it does not jump; below `sm:` it wraps under the title); it
  links to `/`, empties the salary field and puts focus on the title.
- **City**: a styled native `<select>`, first option "all cities", the rest from `GET /cities`.
  While the cities are loading or failed, a city from the URL shows as "Обране місто", so the
  active filter is visible and clearable. When the cities fail, a line under the form says
  "Не вдалося завантажити міста." with "Спробувати ще раз"; focus returns to the select.
  The same live region announces retry progress and completion.
- **Salary**: `type="text"` + `inputMode="numeric"`, digits only, no leading zeros (a lone `0`
  stays), at most 7, no grouping; an edit that would make 8 digits, or puts a `-` or `−` before
  the first digit, is rejected whole and the caret stays put. A pasted fraction is dropped
  (`25 000,50` → `25000`); `25.000`, `25,000` and `25 000` keep their digits.
- **Remote**: a styled native checkbox.
- **Layout**: stacked below `sm:`, a 2×2 grid from `sm:` to `lg:`, one row from `lg:`.
- **Look** (`91:294`, `91:317`): fields 44 tall, radius 10, 1px `--color-line`, px 12, 16/24;
  search flex-1, city and salary 200 wide from `lg:`; checkbox 20×20 radius 5, checked = accent
  fill with a white check, its label row 44 tall; gap 16, actions gap 15; full-width button below
  `sm:`.

## List

- **Title**: the result count, "Знайдено 1 вакансію / 3 вакансії / 40 вакансій"
  (`Intl.PluralRules('uk')`), "Знайдено 0 вакансій" for an empty result, "Вакансії" while loading. `document.title` follows the page.
- **10 per page, newest first** — the API's order; the client never re-sorts.
- **Loading**: skeleton cards replace the cards at once whenever the list asked for is not
  cached — first load, a filter, a page — with the title "Вакансії", no pagination, `aria-busy`
  and the status text "Завантаження вакансій". A cached list, and the prefetched next page, show
  instantly. If the new result removes the focused control, focus moves to the results region.
- **A request that does not answer in 10 s** ends in the error block; a timeout is not retried.
- **Empty**: "Нічого не знайдено", a hint, and "Скинути фільтри" — the same reset as the title's.
- **Error**: a message and "Спробувати ще раз"; focus moves to the title, since the button unmounts.
- **Prefetch**: hovering or focusing a card prefetches its details. Once a page's own data lands
  and it is not the last, the next page is prefetched once, with the read's usual retries.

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
- `<nav aria-label="Пагінація">`; `aria-current="page"` marks the page on screen; none is drawn
  while a page loads.
- **A click** on a page link pushes one history entry and goes to its canonical URL
  (`?page=abc` → `/`); a plain click moves focus to the `<h1>`. Scroll is React Router's
  `<ScrollRestoration />` (`AppShell`): a link starts at the top, Back/Forward restore the
  position; filter writes (nuqs) do not scroll.
- **Past the last page** (`?page=99`): "Такої сторінки немає" and a link to the same URL without
  `page`; the title keeps the total, no pagination.
- **Known**: a page clicked within the search's 300 ms pause drops the typed text.
- **Look** (`91:308`, desktop): centered row 24px below the list, gap 8 (4 below `md:`), 44×44
  items, `rounded-control`, numbers 16/24 ink; current `bg-surface` + 2px ink border; 24px arrow
  icons. Not drawn, ours: disabled arrow `text-line`, hover `bg-surface`, ellipsis 16px below `md:`.

## Copy

| Where | Text |
| --- | --- |
| Page title | "Вакансії" |
| Result count | "Знайдено 0 вакансій / 1 вакансію / 3 вакансії / 40 вакансій" — also announced by the status region after a change |
| Search button | "Знайти" |
| Search clear (×) name | "Очистити пошук" |
| Reset, form row and empty result | "Скинути фільтри" |
| Field placeholders | "Посада або компанія", "Усі міста", "Зарплата від"; checkbox "Віддалено" |
| City not in the loaded list | "Обране місто" |
| Empty result | "Нічого не знайдено", a hint |
| Page past the last | "Такої сторінки немає", link to page 1 |
| List error | a message and "Спробувати ще раз" |
| Pagination landmark | `aria-label="Пагінація"` |
| Pagination links | "Попередня сторінка", "Наступна сторінка", "Сторінка {n}" |
| Page past the last, link | "Перейти на першу сторінку" |
