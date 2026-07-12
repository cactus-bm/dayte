# Parser

Tracks issue [#5 — Implement the parser](https://github.com/cactus-bm/dayte/issues/5).
Status: **drafting** — API shape decided 2026-07-12.

## Decisions

### D1 — Two entry points: throwing `parse` and null-returning `tryParse`

(Decided 2026-07-12.)

- `parse(text)` returns a Dayte or raises/throws the single documented
  error type (working name `DayteParseError`).
- `tryParse(text)` returns a Dayte or `None`/`null` — the idiomatic
  validation path in both ecosystems; it never throws on bad input.

Both accept exactly the strict grammar of
[03-grammar.md](03-grammar.md) — no leniency, no locale, no environmental
influence, no fallback to native `Date`/`datetime` parsing.

## Standing requirements (from the grammar and temporal model)

- Output values carry their `text` (the exact input, byte-for-byte),
  stated precision, stated components only, and the zone designator when
  present. Zone context is never read from the text — it arrives only via
  the constructor's optional `tz` argument
  ([02-value-representation.md](02-value-representation.md), D5).
- Impossible dates reject (`2025-13`, `2025-02-30`, `2023-02-29`), valid
  leap days parse (`2024-02-29`).
- Errors carry what was expected and where the input diverged; no partial
  values, no best-effort results.
- Both implementations consume the shared corpus
  (`spec/grammar-corpus.json`) directly in their test suites.

## Open questions

- Error detail shape: position + expected-token fields on the error object
  (structured), or message-only?
- Recursive-descent versus per-production regex internally (error quality
  favours the former; decide at implementation).
- Bulk-parsing performance targets — out of scope for milestone one,
  revisit with real workloads.
