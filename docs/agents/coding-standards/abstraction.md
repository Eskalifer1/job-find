# Abstraction and reuse

When to factor something out, and what shape it takes so the second caller does not have to
re-derive it. Where code lives is `layers.md`; how a type is written is `typescript.md`.

## Name the values

**A value carrying meaning is a named constant, read through one object.** A status, a role, an
error code, a limit — `API_ERROR.NOT_FOUND`, not `'not-found'` at the call site. The literal is
written once, in `src/shared/constants/<subject>/index.ts` (or beside its one owner in `api/` or a
feature), and the union type is derived from the object
(`type ApiErrorKind = (typeof API_ERROR)[keyof typeof API_ERROR]`).

**A set of related values is one object, not loose names.**

**A step owed on every new member of a set is held by `tsc` or a test, never by memory alone.** The
doc says what the step is; the type or the test is what names it when it is forgotten. A table
keyed by the set is typed `Record<keyof typeof SOURCE, …>` or `satisfies` it — a label per
badge per vacancy flag, a message per error kind — so a member added to the source and missing here is a compile
error rather than a call site that never runs. A subset of the set is derived from the table that
declares it, never written twice, and derived once into a second constant rather than recomputed at
every site.

## Write a cross-cutting step once

**A step every member of a family performs belongs to a wrapper, not to each member** — written
once and applied by construction, so a new member cannot forget it. The `api/client/` fetch wrapper
is the example: every request gets the base URL, the abort signal, the `ApiError` and the Zod parse
from it.

**The wrapper takes the boilerplate and leaves the decision.** What differs per member stays
visible in the member: the path, the schema, the work itself. A wrapper that also decides what a
member does hides the thing a reviewer came to read.

**The second occurrence is the trigger**, not the third — the same rule of two `layers.md` applies
to code moving down a layer.

**A predicate two sites both act on is one function, not one phrasing each.** A guard and the code
it guards deciding the same question separately looks like duplication and behaves like a hole: the
copies drift, and the guard admits exactly what it exists to refuse. Whether a URL's city is in the
cities list is asked once, and both the URL parser and the city field read its answer.

## Design the shape for the second caller

**A helper is generic over the domain it serves, or it is not a helper.** Anything on a boundary —
`shared/`, `api/client/` — takes its inputs by name, returns a value rather than throwing, and knows
nothing about the one surface that happens to need it first.

**A result is one union with every branch's fields declared.** Both members carry both fields
(`data: null` on the failure, `error: null` on the success), so a caller reads the shape before
narrowing and impossible states — a success with an error — cannot be written down. The discriminant
is `status`, from a constant.

**Sibling functions in one family answer the same shape.** Two of three transitions returning
`Entry | null` and the third returning `Entry` leaves every caller checking on the third's behalf,
and the fourth one written guesses wrong.

**A family of outcomes is one shared vocabulary, not one per feature.** Statuses, error codes, sizes,
variants — a feature adds a member to the existing set rather than starting a private one beside it,
so a consumer learns the vocabulary once. The API error kinds in `src/api/` are the set every
failed request answers with.

## Reuse on the client

**A second variation is a prop, not a second file.** Two components differing by a color, a size or a
label are one component and a variant — `styling.md` for how the variant is expressed.

**An argument a caller would pass empty is optional.** `useVacancyList()`, not
`useVacancyList({})`; the default lives in the signature.

**A hook is named for the behavior it performs**, never for the screen that needed it first:
`useVacancySearch`, not `useListPageFilters`. A hook that cannot serve a second screen is
component-local code that has not been inlined yet.

## Document what leaves the module

**Every field of an exported options or result type carries its own line** — what it is for, what
its edges are, who owns it. The interface is the contract a caller reads instead of the
implementation; a field left bare is the one they will use wrongly. `documentation.md` holds the
rest of the JSDoc rule.

## Build less

**A solved problem takes an established library, not a hand-rolled layer.** URL state, forms,
dates, virtualization — look in the ecosystem (context7) before writing machinery of our own; a new
dependency is weighed against the code it removes, and the PR names the choice.
