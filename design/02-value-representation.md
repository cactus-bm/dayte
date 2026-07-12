# Internal value representation

Tracks issue [#3 — Design the internal value representation](https://github.com/cactus-bm/dayte/issues/3).
Status: **drafting** — equality, laziness, and the field inventory's spine
decided 2026-07-11.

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
  `parsed_from`.
- Python `__eq__`/`__hash__` and a TypeScript `equals()` must agree vector
  by vector in the shared conformance corpus (JS `===` remains reference
  identity; document this).
- Open: whether **location** participates in equality (see O2).

### D2 — Derived values are lazy with memoisation

Range start/end, canonical strings, and other derived values are computed
on first access and cached. Construction stays cheap for bulk parsing.

Consequences:

- Values remain **logically immutable**: memoisation must be invisible
  (no observable state change; thread-safe in Python — compute-then-store
  of an immutable result is safe under the GIL; private cache slots in
  TypeScript that `Object.freeze` accommodates, e.g. closure- or
  WeakMap-based caching).
- Two equal values always produce identical derived results regardless of
  cache state.

### D3 — Field inventory

- `parsed_from` — optional; the exact original text for parsed values,
  absent for constructed ones. Drives JSON form selection (see
  [09-serialization.md](09-serialization.md)).
- `precision` — `year | month | day | hour | minute | second`.
- Stated components down to the precision, nothing deeper.
- `calendar` — fixed `iso8601` for now; stored for future extensibility.
- `zone` — absent (floating) or the stated `Z`/offset from the text.
- `location` — optional caller-supplied context: lat/long, country, state,
  city, or timezone identifier; never parsed from the temporal text (see
  [08-timezone-semantics.md](08-timezone-semantics.md)).
- Reserved, unused space for EDTF uncertainty/approximation markers.

All values are **frozen at construction**; every "modification" (attaching
a location, truncating precision) returns a new value.

## Open questions

- **O1 — bounds representation**: language-native types, an internal
  instant type, or Daytes?
- **O2 — location in equality/hashing**: is a located date equal to the
  same date without a location? (Structural reading says no — the
  statement's context differs — but this needs an explicit call.)
- **O3 — location representation**: a tagged union (`{kind: "latlong" |
  "country" | "state" | "city" | "tz", ...}`) — exact shape to define with
  the resolution design.
- Memory posture for bulk parsing (interning of `parsed_from`?).
