---
name: a11y-review
description: Review changed React components against every WCAG 2.2 AA criterion Biome can't catch — semantics, names, keyboard, ARIA state, forms, pointer, page level, locale. Reads only. /a11y-review [base]; a review axis.
argument-hint: "[range]"
context: fork
agent: general-purpose
background: false
model: sonnet
allowed-tools: Bash(git diff *), Bash(git log *), Bash(git merge-base *), Read, Grep, Glob
---

# Accessibility review

**Run the review below now and report what it finds.** Change no code, and ask nothing.

For direct Codex invocation from the parent, dispatch one fresh `review-axis` with this skill's
path, base and direct-report mode. Inside an axis or an isolated review, run these steps directly.

## Contents

1. Gate 2. Read the full file 3. The eleven categories 4. What Biome holds 5. Severity 6. Report

**The range is the base you were given (the skill argument or the review prompt), or
`$(git merge-base main HEAD)` when none was** — the branch against
`main` plus the uncommitted working tree, which is where `/build` leaves its work. `git diff <range>`
covers every new file too, because the write hook `git add -N`s them.

What this repo promises accessibility-wise is
`docs/agents/coding-standards/accessibility.md`. What a review may report at all is
`docs/agents/coding-standards/review-boundaries.md` — read it before reporting anything.

## 1. Gate — is there a rendered surface in this range?

```sh
git diff --name-only <range> -- 'src/app/**/*.tsx' 'src/pages/**/*.tsx' 'src/features/**/*.tsx' 'src/shared/**/*.tsx'
```

**Those four trees are the surfaces a User reaches, and they are the whole scope of this review.**
Test files (`index.test.tsx`) are out of scope.

**Empty list means zero findings.** Report the empty result and stop — no reading, no reasoning
about what a future component might do.

## 2. Read the full file, judge the changed lines

Read every changed `.tsx` whole, plus each file that renders a changed component (`grep` its export
name).

**Report on lines this range changed.** A line the range left alone is reportable only where the
change made it wrong — a new `role="list"` around an old child, a lifted state that orphans an
`aria-controls`.

## 3. The eleven categories

**Read `.agents/skills/a11y-review/checklist.md` before judging anything.** It carries every Level A and AA
success criterion in WCAG 2.2 under these eleven headings, with what each one looks like in a React
diff, plus the criteria held by a token or a browser instead.

Walk all eleven per file, in this order. A category applies whether or not the file has interactive
elements — a component rendering one image still fails category 2.

1. **Semantics and structure** — the element carries the meaning, and visual grouping has markup
   behind it. Landmarks placed once each per page, headings descending from a single `h1`.
2. **Accessible name** — every interactive element and every image resolves to a name a screen
   reader can speak, and an `aria-label` never contradicts the visible text.
3. **Keyboard and focus** — every action reachable and operable by key, focus moving into and back
   out of what opens, and never trapped.
4. **ARIA state** — the state properties track real state on every branch, including first render.
5. **Forms** — labels, error wiring, `autocomplete`, confirmation before something irreversible, and
   an authentication path that allows paste and autofill.
6. **Dynamic content** — what changes announces itself, and nothing runs on a timer the User cannot
   stop.
7. **Pointer and target** — no action bound to pointer-down, and every gesture or drag has a plain
   click equivalent.
8. **Page level** — skip link, route title, consistent nav and help placement. Judged on layouts and
   route files, not on every component.
9. **Non-visual cues** — nothing carried by color, shape or position alone.
10. **Locale** — `lang="uk"` on the document and `lang` on an inline phrase in another language.
    Hardcoded Ukrainian strings are the design, not a finding.
11. **Layout resilience** — no `px` type scale, no fixed height around growing text, no orientation
    lock.

## 4. What Biome already holds — never report these

Biome runs the full `a11y` recommended preset (`biome.json`), so these are red at the gate before a
review ever starts. A finding naming one of them means the gate is broken, not the code:

```
noAccessKey noAmbiguousAnchorText noAriaHiddenOnFocusable noAriaUnsupportedElements noAutofocus
noDistractingElements noHeaderScope noInteractiveElementToNoninteractiveRole noLabelWithoutControl
noNoninteractiveElementToInteractiveRole noNoninteractiveTabindex noPositiveTabindex noRedundantAlt
noRedundantRoles noStaticElementInteractions noSvgWithoutTitle useAltText useAnchorContent
useAriaActivedescendantWithTabindex useAriaPropsForRole useAriaPropsSupportedByRole useButtonType
useFocusableInteractive useGenericFontNames useHeadingContent useHtmlLang useIframeTitle
useKeyWithClickEvents useKeyWithMouseEvents useMediaCaption useSemanticElements useValidAnchor
useValidAriaProps useValidAriaRole useValidAriaValues useValidAutocomplete useValidLang
```

**Color contrast and focus-ring styling are out of scope** — tokens hold them (`@theme` and the
global `:focus-visible` rule in `src/styles/index.css`), and this review reads no rendered pixels. Target
size, reflow and focus obscured by a sticky element are measured in a browser, not here; the
"held elsewhere" table in `checklist.md` says what remains reportable from the code for each.

## 5. Severity

| Severity | What lands here |
| --- | --- |
| `high` | Content or action unreachable by keyboard, or an interactive element with no accessible name. A user cannot complete the task at all. |
| `medium` | Semantics or state wrong — heading order broken, `aria-expanded` lying, a landmark missing or duplicated, an error not tied to its control. The task is completable, the experience is wrong. |
| `low` | Everything else. |

## 6. Report

**Every finding cites a WCAG 2.2 AA success criterion by number and name** — `1.1.1 Non-text
Content`. A finding with no criterion behind it is taste, and `review-boundaries.md` drops it.

Each finding carries: the file and line, one sentence on what breaks, the criterion, and the concrete
fix.

**Called as an axis of `review-changes`** — one `FINDING` line
per finding in the shape `/review-changes` section 7 gives, the criterion as the rule.

**Called directly** — a markdown table, most severe first, then one line naming which of the
eleven categories came back clean.

Zero findings is a complete answer. Report it in one line and add nothing.
