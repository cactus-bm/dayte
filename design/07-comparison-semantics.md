# Comparison semantics

Tracks issue [#8 — Implement comparison semantics](https://github.com/cactus-bm/dayte/issues/8).
Status: **drafting** — API shape decided 2026-07-12; ordering derives from
range and timezone decisions.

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
- interval operation: `intersection` (details to be specified);
- the two comparator factories above.

Python does **not** implement `<`/`<=` (and `sorted()` without a `key` will
raise accordingly): a default operator would silently privilege one of the
two orders. Cross-language parity beats operator convenience. `==` remains
structural equality per
[02-value-representation.md](02-value-representation.md).

### D3 — Definite predicates are honest under widening

Predicates fire only when guaranteed by the wyndows. For values whose
wyndow is widened by ambiguous zone context or DST overlap
([08-timezone-semantics.md](08-timezone-semantics.md)), that means: true in
every candidate reading, else false.

## Open questions

- Tie-breaking within each comparator for deterministic sorts (proposal:
  bound, then precision coarse-to-fine, then components, then zone state) —
  must be identical in both languages.
- "Possibly" relationships: are `mayBeBefore`-style predicates offered, or
  documented compositions (e.g. `!isAfter && !isBefore` ⇒ ranges touch or
  overlap)?
- `intersection` result when operands merely touch (half-open ⇒ empty) and
  its return type — noting a Dayte is never a period, so a non-aligned
  intersection cannot be a Dayte (a bounds pair? a future Raynge?);
  whether `union`/`span` ships.
- Do the comparator factories accept an option to resolve floating values
  with a zone for the duration of one sort?
- `?`/`~` qualifiers and predicates: current position is that qualifiers
  do not alter wyndows or predicate results (they are preserved
  properties of the record) — confirm, or design a qualified-result
  variant.
