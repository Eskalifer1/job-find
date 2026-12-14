# Vacancies

A single-page app for searching job vacancies: a list with search, filters and pagination, a
details page, and a heart that saves a vacancy through the API. Built as a take-home for Work.ua
from a Figma mock; the UI is Ukrainian.

## Language

**Vacancy**: one job posting from `GET /vacancies`. Never "job" or "offer" in code.

**Filters**: `q`, `city`, `salaryFrom`, `remote` — the search the User applies; with `page` they are
the **list params**, held in the URL.

**Favorite**: a vacancy the User saved with the heart (`isFavorite`, `POST` / `DELETE
/favorites/:id`).
_Avoid_: bookmark, saved.

**Closed**: a vacancy no longer accepting applications (`isClosed`); still viewable, and the heart still works.

**Hot**: a vacancy the employer promoted (`isHot`), shown with a badge.

**Demo mode**: the app running on MSW fixtures because `VITE_API_BASE_URL` is empty.

**User**: the person using the app, capitalized.
