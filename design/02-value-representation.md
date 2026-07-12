# Internal value representation

Tracks issue [#3 — Design the internal value representation](https://github.com/cactus-bm/dayte/issues/3).
Status: **drafting** — equality decided 2026-07-11.

## Decisions

### D1 — Equality is structural: same statement

Two Daytes are equal when their **stated components, precision, and zone
state** all match. Equality is about what was said, not about the interval
it happens to denote and not about the raw text that said it.

- `parse("2025-12") == parse("2025-12")` — always.
- A month value is never equal to any day value, even a hypothetical range
  twin: differing precision means differing statements.
- If the grammar ever admits formatting variants (e.g. a lowercase `t`),
  they compare equal when the statement is the same; the original text is
  preserved for round-tripping but does not participate in equality.

Rationale:

- Extensional (same-range) equality would let values of different precision
  collapse together, destroying the human-statement identity the library
  exists to preserve.
- Textual equality would make semantically identical values unequal on a
  formatting quirk, surprising users of maps/sets.

Consequences:

- Hashing must be derived from (components, precision, zone) — never from
  the original string.
- Python `__eq__`/`__hash__` and a TypeScript `equals()` must agree vector
  by vector in the shared conformance corpus (JS `===` remains reference
  identity; document this).

## Field inventory (proposed, not yet decided)

- `original` — exact input text (absent for programmatically built values).
- `precision` — `year | month | day | hour | minute | second`.
- `calendar` — fixed `iso8601` for now; stored for future extensibility.
- `zone` — absent (floating) or the stated `Z`/offset.
- Stated components down to the precision, nothing deeper.
- Reserved, unused space for EDTF uncertainty/approximation markers.

## Open questions

- Are derived values (range start/end, canonical string) computed eagerly at
  construction or lazily with memoisation?
- Whether a date-only value can carry an optional locale/zone association
  (raised in the comparison discussion — see
  [08-timezone-semantics.md](08-timezone-semantics.md)).
- Bounds representation: language-native types, internal instant type, or
  Daytes?
- Memory posture for bulk parsing (interning of originals?).
