# Vacancy details

The `/vacancies/:id` route: one vacancy in full. How the code is written is
`docs/agents/coding-standards/`; this doc is what the feature does.

**Status: built** — stage 7.

Figma: details desktop `91:434`, mobile `91:475` (`docs/design.md` → Figma).

## Loading

- **The route is lazy** — its own chunk, fetched in the background once the app is idle, or on
  the first visit if that comes sooner. On a direct visit the shell draws at
  once and the route's outlet shows the back link, the skeleton and "Завантаження вакансії" until
  the chunk lands. If the temporary back link has focus, focus moves to the route container.
  A chunk that fails to load (a tab on an old deploy) reloads the page, at most
  once per 30 s.
- **With an API URL, `GET /vacancies/:id` starts in parallel with the chunk**, from the route's
  static loader, on every entry to the route; a direct visit gains most, because it starts before
  the chunk lands. The page joins that request: one request, not one after the chunk. An invalid
  id sends none. A failure of this early request is swallowed there; the page shows its own error
  or not-found state and its retry. If it fails before the page mounts, the page shows that
  result and does not ask again; "Спробувати ще раз" does. In demo mode the loader does nothing,
  because the router is made before the mock worker runs.
- **Opened from the list, it renders at once** from the vacancy already in the list cache (the
  freshest cached page that holds it), then refreshes from `GET /vacancies/:id`; the request is
  always made and its answer replaces the copy. The heart works on the copy. Opened directly, it
  shows a skeleton until the answer lands.
- **The copy survives a failed refresh** (503, network error, timeout): it stays on screen. A 404
  replaces it, and any cached copy, with "Вакансію не знайдено". With no copy anywhere, a failure
  is the error block.
- **Back to the list returns from cache**, so the list, its filters and its scroll position come
  back without a skeleton (`data-fetching.md` → Defaults).
- `document.title` is the vacancy title.

## Content

- **Title** in full (`<h1>`), with the hot and closed badges (`vacancy-list.md` → Card); closed
  greys the title, the salary and the logo as on the card.
- **Company**: name and logo, the logo fallback as on the card.
- **Facts** "Місто" (the card's location line), "Зарплата" (the card's salary line),
  "Опубліковано"; a fact with no value is not drawn.
- **Date** always absolute: "28 листопада 2026" (no "р."), counted in `Europe/Kyiv`.
- **All tags**, wrapping.
- **Description** under "Опис вакансії": split on `\n`, empty lines dropped, each paragraph a
  `<p>`, rendered as text, never as HTML.
- **Favorite toggle** with visible text "Зберегти" / "Збережено" (`favorites.md`).

## Back link

Opening a vacancy from its list card moves focus to "До списку вакансій".

"До списку вакансій" goes back only when the User came from the list: with the card link's
`fromList` state, a plain click calls `navigate(-1)`, so the filters, page and scroll return.
Without the state (a pasted link, a new tab) or with a modifier key held, it is an ordinary link
to `/`. A reload keeps the history entry's state, so the link still goes back — to the list, which
is still the previous entry.

## Failure

- **Unknown or non-numeric id** (`404`, or an id that is not a plain positive integer — `abc`,
  `0`, `1.5`, `1e2`, `007` — rejected before any request) → "Вакансію не знайдено" with a link to
  the list.
- **Any other error** → a message and "Спробувати ще раз"; focus moves to the details region
  before the button unmounts. That region keeps focus if the retry returns 404.
- **Announcements**: the details status region announces loading and the loaded vacancy title.

## Look

Not drawn, ours: back link hover underline and a 44px row; the toggle's saved state.

- **Page** (`91:434` / `91:475`): back link, then the card; gap 24, 16 below `md:`.
- **Back link** (`91:431`): arrow-left 20px, gap 6, 15/24 semibold `--color-link`.
- **Card**: white, 1px `--color-line`, `rounded-card` (`rounded-card-mobile` below `md:`), padding
  32 (20), column gap 24 (20).
- **Header**: a row with the toggle at the right, gap 20; below `md:` a column, gap 16, toggle full
  width. Logo 72×72 (56×56), radius 12; title 28/34 (22/28) semibold; company 16/22 (15/22)
  `--color-muted`; column gap 6.
- **Toggle** (`91:425`): white, 1px `--color-line`, `rounded-control`, pl 16 pr 18 py 10, gap 8,
  heart 24px, 15/24 semibold ink.
- **Dividers**: 1px `--color-divider`, between header and facts and before the description.
- **Facts** (`91:449`): a row, gap 48; a column, gap 16, below `md:`. Label 13/18 `--color-muted`,
  value 15/22 semibold ink, gap 2; map-pin 16px before the location, gap 4.
- **Tags** (`91:463`): wrap, gap 8, the card's tag chip.
- **Description** (`91:470`): max width 760 from `md:`, gap 12; heading 20/28 semibold, paragraphs
  16/26.

## Copy

| Where | Text |
| --- | --- |
| Back link | "До списку вакансій" |
| Fact labels | "Місто", "Зарплата", "Опубліковано" |
| Description heading | "Опис вакансії" |
| Toggle | "Зберегти" / "Збережено" |
| Loading (status and tab title) | "Завантаження вакансії" |
| Not found | "Вакансію не знайдено", link to the list |
| Error | "Не вдалося завантажити вакансію. Перевірте з’єднання і спробуйте ще раз." and "Спробувати ще раз" |
