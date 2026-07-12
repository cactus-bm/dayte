# Comparison semantics

Tracks issue [#8 — Implement comparison semantics](https://github.com/cactus-bm/dayte/issues/8).
Status: **drafting** — API shape decided 2026-07-12; ordering derives from
the wyndow and timezone decisions.

## Decisions

### D1 — No single total order; two sanctioned comparators

Reduced-precision values admit moment-wide-or-wider wyndows, and wyndows
overlap, so no single `<` can always tell the truth. The library ships two explicit
total-order comparators:

- **by earliest possible moment** (wyndow start), and
- **by latest possible moment** (wyndow end, exclusive per
  [06-range-semantics.md](06-range-semantics.md)),

exposed as comparator factories for sorting (working names
`Dayte.byEarliest` / `Dayte.byLatest`).

Ordering across mixed precision follows the project owner's principle
(2026-07-11): a date with no time sorts **before** a more precise time it
contains when ascending (by earliest) and **after** it when descending (by
latest) — this falls out of the half-open bounds with no special cases.

### D2 — Named methods only; no Python rich-comparison operators

(Decided 2026-07-12.) Both languages expose the same named API and nothing
else:

- definite predicates: `isBefore`, `isAfter`, `contains`, `overlaps`
  (all statements about wyndows);
- **possibly predicates** (decided 2026-07-12, first-class):
  `mayBeBefore`, `mayBeAfter`, `mayOverlap` — true when the wyndows make
  the relationship possible but not certain (`mayBeBefore(other)` ⇔ own
  wyndow start < other's wyndow end). The definite/possible split is the
  library's defining honesty; both directions are easy to say;
- the two comparator factories above.

Python does **not** implement `<`/`<=` (and `sorted()` without a `key` will
raise accordingly): a default operator would silently privilege one of the
two orders. Cross-language parity beats operator convenience. `==` remains
structural equality per
[02-value-representation.md](02-value-representation.md).

### D3 — Deterministic tie-breaking: coarse before fine

(Decided 2026-07-12.) Within each comparator, values sharing the relevant
bound order by a fixed cascade, identical in both languages:

1. the comparator's bound (wyndow start for `byEarliest`, wyndow end for
   `byLatest`);
2. precision, **coarser first** (`2025`, then `2025-01`, then
   `2025-01-01` — the year heads its months and days, mirroring
   containment);
3. remaining stated components;
4. zone state;
5. uncertainty qualifier.

### D4 — No interval operations in milestone one

(Decided 2026-07-12, superseding the earlier intersection decision.)
`intersection`, `union`, and `span` are **removed from milestone one**.
The predicates (`overlaps`, `contains`, `mayOverlap`, …) answer the
questions that matter without producing a value; the *result* of an
interval operation is period-shaped or textless (an intersection of two
zoned wyndows need not align to any precision period, so it could not
satisfy the every-value-has-text rule). Revisit alongside **Raynge**
([issue #13](https://github.com/cactus-bm/dayte/issues/13)), where such
results have a natural home.

### D5 — Definite predicates are honest under widening

Predicates fire only when guaranteed by the wyndows. For values whose
wyndow is widened by ambiguous zone context or DST overlap
([08-timezone-semantics.md](08-timezone-semantics.md)), that means: true in
every candidate reading, else false.

Two consequences settled elsewhere land here for completeness: uncertainty
qualifiers never alter a wyndow ([03-grammar.md](03-grammar.md), D3), so
they never alter a predicate or comparator result; and mixed
floating/zoned comparisons are total
([08-timezone-semantics.md](08-timezone-semantics.md), D4), so the
comparator factories need no zone-resolution option.

## Open questions

- None at present — remaining detail (bound types, conformance vectors)
  is tracked in the sibling documents and the implementation issues.
