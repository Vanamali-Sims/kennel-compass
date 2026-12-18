# ADR 0002: Deterministic, explainable scoring

**Status:** accepted, 18 Dec 2026

## Context
The quiz recommends three breeds. People will act on that, so every result has to be explainable: "why did it pick this?" must have a concrete answer, and the same answers must always give the same result.

## Decision
Scoring is plain TypeScript in `packages/scoring`, with no model or randomness.

- Ten dimensions (exercise, space, experience, allergies, kids, other pets, grooming, size, time alone, priority). Each produces a fit from 0 to 1 and has a fixed weight:

  | Dimension | Weight | Fit |
  |---|---|---|
  | Exercise | 3 | `1 − |energy − target| / 4`, target from daily exercise (1.5 / 2.5 / 4 / 5) |
  | Allergies | 3 (only if yes) | shedding 1 → 1, 2 → 0.5, 3+ → 0 |
  | Space | 2 | apartment rating meets the need for the home (4 / 3 / 2 / 1) |
  | Experience | 2 | beginner-friendly meets the need (first dog 4, some 3, experienced 1) |
  | Kids | 2 young, 1 older, 0 none | kid-friendly meets 4 (young) or 3 (older) |
  | Priority | 2 (0 if no preference) | `(trait − 1) / 4` for trainability, watchdog or quietness |
  | Other pets | 1.5 (0 if none) | other-pets meets 4 (cats) or 3 (dogs) |
  | Grooming | 1.5 | grooming at or under the tolerance (2 / 3 / 5) |
  | Size | 1.5 (0 if any) | in the chosen group 1, one step away 0.5, else 0 |
  | Time alone | 1.5 | alone-tolerance meets the need (1 / 3 / 4) |

  "Meets" means 1 at or above the need, minus 0.25 per point short.
- Score = weighted mean of active fits × 100.
- Dealbreakers rank a breed after all others: allergies with shedding ≥ 3; young kids with kid-friendly ≤ 2; cats with other-pets ≤ 1.
- Ties break on surplus (how comfortably a breed clears the minimums), then name.
- Reasons ("why this fits") are the strongest fits; the "concern" is the weakest fit below 0.75.

## Testing
A Vitest suite runs every one of the 124,416 answer combinations and checks each breed comes first at least once. That test caught five breeds that could never win because another breed equalled or beat them on every trait. The fix was a tenth question (what you most want from a dog) with three new traits, plus merging home and yard into one question, rather than bending ratings to force a result.

## Consequences
- Every result can be traced to numbers on the breed page.
- Strapi editors can reword questions and options, but not change keys, values or weights; those need a code change and a passing test.
- Weights are judgement. They are documented here so they can be argued with.
