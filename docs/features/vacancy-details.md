# Vacancy details

The `/vacancies/:id` route: one vacancy in full. How the code is written is
`docs/agents/coding-standards/`; this doc is what the feature does.

**Status: specified** — built in stage 7.

Figma: details desktop `91:434`, mobile `91:475` (`docs/design.md` → Figma).

## Loading

- **The route is lazy** — its chunk loads on first visit.
- **Opened from the list, it renders at once** from the vacancy already in the list cache, then
  refreshes from `GET /vacancies/:id`. Opened directly, it shows a skeleton until the answer lands.
- `document.title` is the vacancy title.

## Content

- **Title** in full, with the hot and closed badges (`vacancy-list.md` → Card).
- **Company**: name and logo, the logo fallback as on the card.
- **Salary and location** as on the card.
- **Date** always absolute: "28 листопада 2026", counted in `Europe/Kyiv`.
- **All tags**, wrapping.
- **Description**: split on `\n`, empty lines dropped, each paragraph a `<p>`, rendered as text,
  never as HTML.
- **Favorite toggle** with visible text (`favorites.md`).

## Back link

"До списку вакансій" goes back only when the User came from the list: with the card link's
`fromList` state, a plain click calls `navigate(-1)`, so the filters, page and scroll return.
Without the state (a pasted link, a new tab, a reload) or with a modifier key held, it is an ordinary
link to `/`.

## Failure

- **Unknown or non-numeric id** (`404`, or a parse that fails before any request) → "Вакансію не
  знайдено" with a link to the list.
- **Any other error** → a message and "Спробувати ще раз".

## Copy

| Where | Text |
| --- | --- |
| Back link | "До списку вакансій" |
| Not found | "Вакансію не знайдено", link to the list |
| Error | a message and "Спробувати ще раз" |
