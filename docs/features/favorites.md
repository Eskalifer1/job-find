# Favorites

The heart that saves a vacancy, on the card and on the details page. How any optimistic mutation
is written is `docs/agents/coding-standards/data-fetching.md` → Writing; this doc is what this one
does.

**Status: specified** — built in stage 8.

## API

`POST /favorites/:id` saves, `DELETE /favorites/:id` removes. Both are idempotent and answer `204`
with no body; the result surfaces as `isFavorite` on the next read of the vacancy.

## Behavior

- **Optimistic**: the heart flips on click, in every cached list page and the detail entry at once.
- **Last click wins**: clicks on one vacancy run in order.
- **The truth is refetched** once the last pending favorite request settles, never while another
  is in flight.
- **Hearts are disabled while the list shows the previous page** (placeholder data), which no
  optimistic write reaches.
- **On failure** the heart flips back and a toast says "Не вдалося зберегти вакансію" (sonner).
- **A closed vacancy can still be saved.**

## Controls

- **Card**: an icon-only `<button aria-pressed>`, 44×44, named for its vacancy so twenty hearts are
  told apart ("Зберегти вакансію «Frontend-розробник»").
- **Details**: a button with visible text "Зберегти" / "Збережено" and no `aria-pressed` — the
  text already names the state, and a pressed state on top would announce it twice. Disabled while
  the page shows the list's copy (placeholder data).
- **Look**: hover puts a `--color-accent-soft` circle behind the icon; pressed is a filled
  `--color-accent` heart.

## Not built

No "my favorites" page — the API has no endpoint that lists them (README).

## Copy

| Where | Text |
| --- | --- |
| Card button name | "Зберегти вакансію «<title>»" |
| Details button | "Зберегти" / "Збережено" |
| Failure toast | "Не вдалося зберегти вакансію" |
