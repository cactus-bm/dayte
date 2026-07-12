# Accepted grammar

Tracks issue [#4 — Specify the accepted Dayte grammar](https://github.com/cactus-bm/dayte/issues/4).
Status: **drafting** — zone designators decided 2026-07-11.

## Decisions

### D1 — Zone designators are accepted from the start

Time-bearing forms (those containing `T`) may carry a zone designator:
`Z` or a numeric offset `±HH:MM`. Date-only forms may not.

Accepted shape families:

```text
YYYY
YYYY-MM
YYYY-MM-DD
YYYY-MM-DDTHH         [Z | ±HH:MM]
YYYY-MM-DDTHH:MM      [Z | ±HH:MM]
YYYY-MM-DDTHH:MM:SS   [Z | ±HH:MM]
```

- A value with a designator is **zoned**; without one it is **floating**
  (see [08-timezone-semantics.md](08-timezone-semantics.md)).
- IANA zone names (`Europe/London`) are **not** in the grammar yet.
- `2025-12-14T14Z` (hour precision, zoned) is valid: the designator
  qualifies the statement, it does not add precision.

Rationale: without zone syntax, zoned values would be unconstructible and
the timezone-semantics work would have nothing real to define; serialization
needs designators to round-trip.

## Open questions

- Case sensitivity: accept lowercase `t`/`z`? (Strict uppercase aids
  round-trip simplicity; lenient parse must never break `original`
  preservation.)
- Year range: `0001–9999` only, or negative/expanded years now?
- `24:00` end-of-day: proposed **rejected** — confirm.
- Fractional seconds: proposed excluded from milestone one — confirm.
- Offset range and granularity (e.g. is `+14:00` the cap? are seconds in
  offsets, `±HH:MM:SS`, rejected?).
- EDTF forward-compatibility appendix: confirm each planned EDTF feature
  (`?`, `~`, `X` digits, seasons, intervals, sets) has unambiguous
  syntactic room alongside the designator decision.
