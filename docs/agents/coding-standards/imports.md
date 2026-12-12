# Imports and exports

How a module is reached and what it exposes. Which layer may import which is `layers.md`.

**Order is machine-enforced and auto-fixed** (`assist.actions.source.organizeImports` in
`biome.json`). Do not hand-sort, and do not restate the group list anywhere.

**No two `overrides` in `biome.json` may cover the same path and set the same rule.** A rule's
`options` are replaced by the last override, so the earlier fence goes silently dead. One override
owns a path, carrying that path's full list.

**Alias or relative turns on the module boundary**, never on the count of `../`. A module is one
folder directly under a layer segment (`features/vacancies`, `api/vacancies`). Inside it: relative.
Crossing into another module or layer: `@/`. Inside `shared/`: always `@/`, because it is a set of
independent units.

**One primary export per file**, named to match its folder. A small pure companion may share the
file when it exists only for the primary one.

**No barrel files.** A barrel pulls every module it re-exports into the graph and hides the real
dependency from the layer fence. A unit's own `index.ts(x)` holding its code is not a barrel; an
`index.ts` that only re-exports is.

**Exports sit at the end**, in one `export { … }` statement, so the public surface reads in one
place. `style/useExportsLast` catches most of it; the rest is review.
