# Parser

Parsing turns strings of the strict grammar
([03-grammar.md](03-grammar.md)) into immutable values — `Dayte.parse`
for date-led forms (including the `T` forms, which attach a Tyme) and
`Tyme.parse` for standalone time forms. There is no leniency, no locale,
no environmental influence, and no fallback to native `Date`/`datetime`
parsing.

## Two entry points per type

- `parse(text)` returns the value or raises/throws the single documented
  error type.
- `tryParse(text)` returns the value or `None`/`null` — the idiomatic
  validation path in both ecosystems; it never throws on bad input.

## Errors are structured

One error type (working name `DayteParseError`, shared shape in both
languages) carrying:

- the offending input;
- the position where parsing diverged;
- what was expected at that position;
- a human-readable message assembled from those fields.

No partial values, no best-effort results. The conformance corpus asserts
on position and expectation, not just on failure.

## Requirements

- Output values carry their `text` (the exact input, byte-for-byte),
  stated precision, stated components only, and the qualifier when
  present. Location context is never read from the text — it arrives only
  via the constructor's optional `tz` argument
  ([02-value-representation.md](02-value-representation.md)).
- Impossible dates reject (`2025-13`, `2025-02-30`, `2023-02-29`); valid
  leap days parse (`2024-02-29`).
- Anything with a zone designator or offset rejects: it is a timestamp,
  and this is not a timestamp library.
- Both implementations consume the shared corpus
  (`spec/grammar-corpus.json`) directly in their test suites, so a corpus
  addition automatically tests both languages.

## Non-requirements

- Parser internals (recursive-descent versus per-production matching) are
  implementation freedom — the structured-error requirements above still
  bind.
- No bulk-parsing performance targets are set in milestone one.
