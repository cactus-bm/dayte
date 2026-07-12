# Comparison semantics

Comparison built on wyndows — honest about what reduced precision can and
cannot guarantee — is Dayte's defining capability. Everything here is
wall-time comparison: there are no offsets in the model, and tz location
context is recorded knowledge that core comparisons **ignore**
(interpretation belongs elsewhere —
[10-interpretation-boundary.md](10-interpretation-boundary.md)).

## Date sorts before time

Comparisons are always **date-sorted before time-sorted**: a Dayte
compares by its date part first; only equal date parts consult the
attached Tymes. This is the day-first principle
([01-temporal-model.md](01-temporal-model.md)) — and it coincides exactly
with wyndow-bound ordering, since a date's wyndow starts before any time
within it. A date with no time sorts **before** a more precise value it
contains when ascending (by earliest) and **after** it when descending
(by latest), with no special cases.

Comparisons are within-type: Dayte with Dayte (attached Tymes included),
Tyme with Tyme. A Dayte and a bare Tyme are different kinds of statement
and do not compare.

## No single total order; two sanctioned comparators

Reduced-precision values admit wide wyndows, and wyndows overlap, so no
single `<` can always tell the truth. The library ships two explicit
total-order comparator factories for sorting:

- **`byEarliest`** — orders by wyndow start;
- **`byLatest`** — orders by wyndow end (exclusive, per
  [06-range-semantics.md](06-range-semantics.md)).

Ties break by a fixed cascade, identical in both languages:

1. the comparator's bound;
2. precision, **coarser first** (`2025`, then `2025-01`, then
   `2025-01-01` — the year heads its months and days, mirroring
   containment);
3. remaining stated components;
4. tz context;
5. uncertainty qualifier.

## Named methods only

Both languages expose the same named API and nothing else:

- **definite predicates** — true only when the wyndows guarantee it:
  `isBefore`, `isAfter`, `contains`, `overlaps`;
- **possibly predicates** — true when the wyndows make the relationship
  possible but not certain: `mayBeBefore`, `mayBeAfter`, `mayOverlap`
  (`mayBeBefore(other)` ⇔ own wyndow start < other's wyndow end). The
  definite/possible split is the library's honesty made easy to say in
  both directions;
- the two comparator factories.

Python does **not** implement `<`/`<=` (so `sorted()` without a `key`
raises): a default operator would silently privilege one of the two
orders, and cross-language parity beats operator convenience. `==`
remains structural equality
([02-value-representation.md](02-value-representation.md)).

Uncertainty qualifiers never alter a wyndow
([03-grammar.md](03-grammar.md)), so they never alter a predicate or
comparator result: they are preserved properties of the record.

## No interval operations

`intersection`, `union`, and `span` do not exist in milestone one. The
predicates answer the questions that matter without producing a value;
an interval operation's *result* is period-shaped, which is Raynge
territory ([issue #13](https://github.com/cactus-bm/dayte/issues/13)) —
they will be revisited there, where such results have a natural home.
