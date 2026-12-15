# Favorites

The heart that saves a vacancy, on the card and on the details page.

**Status: built** in stage 8.

## API

`POST /favorites/:id` saves, `DELETE /favorites/:id` removes. Both are idempotent and answer `204`
with no body; the result surfaces as `isFavorite` on the next read of the vacancy.

## Behavior

- **A click shows at once**, in every button for the vacancy, before the server answers. The button
  stays enabled and focused.
- **The shown value is the latest pending write, else the cached one.** The cache holds only values
  the server confirmed, so an old answer arriving during a write never shows, and a failure
  returns this vacancy alone.
- **Writes for one vacancy run one after another, and the last click wins.**
- After `204`, cancel relevant reads and update `isFavorite` in the cached list pages containing
  the vacancy and in its detail entry. Refresh matching active queries in the background.
- On failure, the button returns to the last confirmed value and "Не вдалося зберегти вакансію"
  shows in a toast (sonner). A failed write with a later one waiting shows nothing: the later one
  decides. A request that gets no answer within 10 s fails like any other, and offline a click
  fails at once. When the failure is not an answer from the server (a timeout, a dropped
  connection) the write may have been applied, so the vacancy's lists and detail are invalidated.
- **A closed vacancy can still be saved.**

## Controls

- **Card**: an icon-only `<button aria-pressed>`, 44×44, named for its vacancy so twenty hearts are
  told apart ("Зберегти вакансію «Frontend-розробник»").
- **Details**: a button with visible text "Зберегти" / "Збережено" and no `aria-pressed` — the
  text already names the state, and a pressed state on top would announce it twice.
- **Look**: hover puts a `--color-accent-soft` circle behind the icon; pressed is a filled
  `--color-accent` heart.

## Copy

| Where | Text |
| --- | --- |
| Card button name | "Зберегти вакансію «<title>»" |
| Details button | "Зберегти" / "Збережено" |
| Failure toast | "Не вдалося зберегти вакансію" |
