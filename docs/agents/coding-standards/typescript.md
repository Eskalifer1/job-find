# TypeScript conventions

How a type is written here. Compiler flags are `tsconfig.json` — `strict` plus
`noUncheckedIndexedAccess` and `noImplicitOverride`; where a type lives is `naming.md`. Where a rule is machine-enforced the config is named and is the
source of truth.

## Escape hatches

Four constructs switch the checker off, and the one legal use of three of them is the same: an
**ambient shim** for a package shipping no types, in a `.d.ts`, with a `biome-ignore` carrying a
reason (`// biome-ignore lint/suspicious/noExplicitAny: upstream ships no types, see <issue>`).

- **`any` → `unknown` plus narrowing.** Machine-enforced (`suspicious/noExplicitAny`).
- **`as` — three cases:** `as const`; narrowing `unknown` _after_ a runtime check has proven the
  shape; the ambient shim. Elsewhere prove the type — a guard, an early return, or narrowing at the
  data boundary.
- **`!` — never.** It cancels `noUncheckedIndexedAccess`, which `tsconfig.json` deliberately pays for.
  Read the element, check it, then use it.
- **`@ts-expect-error`, with a reason, only in the shim case** (`suspicious/noTsIgnore`). It removes
  itself once the line below compiles, which `@ts-ignore` does not.

## Types

**`interface` for object shapes, `type` for unions and compositions.** Machine-enforced
(`style/useConsistentTypeDefinitions`), and it only flags object literals.

**State is a discriminated union** on a `status` field, so impossible states are unrepresentable and
every branch narrows for free. Every `switch` over one ends in `default: assertNever(value)`
(a two-line helper in `src/shared/lib/assertNever/`, created by the first switch that needs it):
while all variants are handled it typechecks, and adding a variant fails `tsc` in every switch
that ignores it.

**No `enum`** — it emits runtime code and never matches what a backend's generated types hold.
Derive: `type Role = User['role']`. When the values must exist at runtime,
`as const satisfies Record<Role, string>` checks the shape without widening it — `as const` alone
skips the check, and a plain annotation widens the values back to `string`.

**`null` is data-absent** (what a backend answers for an empty column); **`undefined` is nothing-provided** (optional prop,
omitted argument). Our own types pick one — `field?: T | null` encodes three states where the
domain has two. **A runtime narrowing keeps the same distinction, and takes the expected type from
the declaration rather than from a sample value**: `typeof stored === typeof fallback` reads `null`
as `'object'`, so it rejects every value a nullable field legitimately holds.

**Check absence with `!value`, not `value === null`.** For an object, a string or a record the two
agree, and the short one is what the rest of the file reads like. Spell the comparison out only
where a falsy value is a *different* answer from an absent one — a timer id of `0`, a timestamp of
`0`, an empty string, or a union being narrowed against `null` on its way to a type guard
(`typeof value === 'object' && value !== null`).

**Drop falsy entries with `filter(Boolean)`.** Neither it nor `(x) => !!x` narrows the element type,
so the shorter one wins; a filter that must narrow spells the comparison out (`(x) => x !== null`).

## Domain types come from the backend's contract

Whatever the backend publishes — generated OpenAPI or GraphQL types, or a Zod schema in
`src/api/<domain>/contract.ts` that parses its answer — is the source of truth for every document
shape. Derive from it — `type OrderSummary = Pick<Order, 'id' | 'total'>` — because a hand-written
parallel `interface Order` drifts from the schema the first time a field changes. **The same holds for any
shape that already exists as data** — a constant table, a JSON config: `typeof` and `keyof` it,
never an `interface` describing what the file holds.

**A relation that may arrive as an id or as the record is resolved once, at the data boundary** —
in `src/api/<domain>/`, returning the resolved shape
(`type OrderWithBuyer = Omit<Order, 'buyer'> & { buyer: User }`) and passing it down. Components
never see `string | User`, and never reach for `as` to get past it.

## Naming and annotation

- **PascalCase, no `Type` suffix** (`Order`); **singular unions** (`Role`, not `Roles`).
- **`{ComponentName}Props`**, including when the type stays in the file — `git grep` works.
- **Generic parameters `T`-prefixed and descriptive**: `TKey`, `TValue`. A single one may be `T`.
- **Exported functions carry an explicit return type**, pinning the module's contract so a change
  inside the function fails at the function rather than three files away. Everything else relies on
  inference. That same boundary carries the JSDoc rule.

## Shape details

- **`object` → `Record<string, unknown>`.** Review-enforced: `noBannedTypes` catches the `Object`
  reference, not the `object` keyword.
- **`{}`, `Object`, `Function` are banned** — `complexity/noBannedTypes`.
- **`import type` / `export type`** on every type-only import and export — `style/useImportType`,
  `style/useExportType`, both safe-fixable.
- **`T[]` for simple types, `Array<T>` for composed ones** — `Array<() => void>`.
- **Complex parameter types get a name**: `function foo(id: string, onDone: OrderSavedCallback)`.
- **`.d.ts` is only for ambient declarations.** `skipLibCheck: true` means `tsc` does not check
  them, so our own types live in `.ts` where they are checked.

## Keep types readable

**Use freely:** `Partial`, `Pick`, `Omit`, `Record`,
`NonNullable`, `Awaited`, `ReturnType`, single-parameter generics. **Justify in a comment or write
two concrete declarations instead:** conditional types, `infer`, template-literal types, recursive
types, mapped types with key remapping.

The test: if understanding the type needs more than one level of substitution held in your head,
write the declarations out.
