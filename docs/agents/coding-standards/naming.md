# Naming and file layout

What a folder or file is called and where its test lives. Which layer it belongs to is `layers.md`.
The write hook refuses a file under `src/` that breaks this layout.

## One folder per unit

**Every unit is a folder holding `index.ts` or `index.tsx`, its test beside it as
`index.test.ts(x)`** — components, hooks, helpers, schemas alike:

```
features/vacancies/components/VacancyCard/index.tsx
features/vacancies/components/VacancyCard/index.test.tsx
features/vacancies/components/VacancyCard/SalaryLine/index.tsx   private to VacancyCard
features/vacancies/hooks/useVacancySearch/index.ts
shared/lib/formatSalary/index.ts
```

Never `VacancyCard.tsx` or `formatSalary.ts` as a bare file. The exceptions are `src/main.tsx`,
`src/test/*`, `src/styles/*` and `*.d.ts`.

**Nesting expresses privacy.** A sub-unit used by one parent is a folder inside it; once a second
parent uses it, it moves to a sibling, or down a layer.

**Types climb a ladder only when the current rung hurts**: inline in `index.tsx` →
`<Unit>/types.ts` → `features/<name>/types.ts`. API shapes are not on this ladder — they are
inferred from the Zod schema (`typescript.md`).

## Names

- **Folders** are named for their export: `PascalCase` for a component, `camelCase` for everything
  else (`useVacancySearch`, `formatSalary`, `vacancyKeys`).
- **Constants** are `SCREAMING_SNAKE`, keys included (`PAGE_SIZE`, `SALARY.MAX_DIGITS`).
- **A name says what the thing is or does**, for a local as much as an export. `data`, `helper`,
  `utils`, `handleClick2` fail; so does a bare verb (`run`, `process`). `toggleFavorite`,
  `parseSearchParams` pass. Length is not the measure.

## Tests

- **Colocated**: `index.test.ts(x)` beside the `index.ts(x)` it covers. The write hook runs it on
  every save of that unit.
- **Playwright specs** live in `e2e/<flow>.spec.ts` (`docs/testing.md`).
