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

- Equality covers the whole statement **including zone context** (decided
  2026-07-11): a value with `tz: "Atlantic/Bermuda"` is not equal to the
  same components without it — they can denote different instants.
- Hashing must be derived from (components, precision, zone, zone context)
  — never from the raw `text`.
- Python `__eq__`/`__hash__` and a TypeScript `equals()` must agree vector
  by vector in the shared conformance corpus (JS `===` remains reference
  identity; document this).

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

- `text` — **always present** (decided 2026-07-12): the exact original
  string for string-constructed values, or the canonical string derived
  from the parts for parts-constructed values. Drives JSON form selection
  (see [09-serialization.md](09-serialization.md)). (Earlier drafts called
  this `parsed_from` and made it optional; the two-constructor decision
  makes it universal.)
- `precision` — `year | month | day | hour | minute | second`.
- Stated components down to the precision, nothing deeper.
- `calendar` — fixed `iso8601` for now; stored for future extensibility.
- `zone` — absent (floating) or the stated `Z`/offset from the text.
- `tz` — optional caller-supplied **zone context** drawn from the tzdb: an
  IANA zone identifier, or an ISO 3166 country code standing for its tzdb
  candidate-zone set. Never parsed from the temporal text — it arrives
  only as the optional constructor argument (available on **both**
  constructor forms) or via attachment (see
  [08-timezone-semantics.md](08-timezone-semantics.md)). The earlier
  free-form location sketch (lat/long, state, city) is removed.
- Uncertainty qualifiers (EDTF-style `?` uncertain / `~` approximate) —
  **first-order in the model** (decided 2026-07-12): carried in the
  representation from milestone one, parseable per
  [03-grammar.md](03-grammar.md) D3 (whole-value, final character), part
  of the statement and therefore of structural equality.

All values are **frozen at construction**; every "modification" (attaching
zone context, truncating precision) returns a new value — attaching zone
context keeps the value's text and adds the context.

### D5 — Two constructors: string, or parts that lead to a string

(Decided 2026-07-12.) The public way to make a Dayte has exactly two
forms, each with an optional `tz`:

- **from a string** — the strict grammar parses it; the string is kept
  verbatim as `text`;
- **from parts** — components down to a chosen textual precision (plus
  optional qualifier); the canonical string is derived immediately and
  becomes `text`.

Every Dayte therefore has a textual form from birth. (Operation results
like `truncateTo` are parts-constructed values; `intersection` results are
the standing anomaly — explicit wyndows have no textual form yet, see O4.)

### D4 — Explicit-wyndow values exist

(Decided 2026-07-12, via comparison D4.) `intersection` returns a
constructed Dayte whose wyndow is the overlap of its operands' wyndows —
which need not align to any precision period. The representation must
therefore express a value whose wyndow is given by **explicit bounds**
rather than derived from components + precision. Exact shape (a bounds
override field? a distinct internal kind?) is open — see O4.

## Open questions

- **O1 — bounds representation**: language-native types, an internal
  instant type, or Daytes?
- **O2 — `tz` field shape**: plain string (IANA id or ISO 3166 code,
  distinguished by tzdb lookup) versus a tagged form; and the field's
  public name.
- **O4 — explicit-wyndow values** (partly resolved 2026-07-12): their
  `precision` reports the finest ladder rung ≥ their wyndow size, per
  [05-precision-model.md](05-precision-model.md) D1a. Still open: stored
  shape, components (absent?), equality/hashing, and the expanded JSON
  object form (which must be able to state bounds).
- Memory posture for bulk parsing (interning of `parsed_from`?).
