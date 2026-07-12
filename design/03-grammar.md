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

### D2 — The grammar is fully strict

(Decided 2026-07-12.) Formatting variants are rejected wholesale:

- uppercase `T` and `Z` only — lowercase rejects;
- no `24:00` end-of-day;
- no fractional seconds;
- years `0001`–`9999` only (no negative or expanded years);
- offsets are exactly `±HH:MM` (no seconds, no `±HH` shorthand);
- no space separator between date and time.

Rationale: strictness makes round-tripping trivially exact and keeps two
spellings of the same statement out of the wild. Leniency can always be
added later without breaking anything; the reverse is impossible.

## Open questions

- Offset numeric range: is `±14:00` the cap (current real-world extreme),
  or any `±HH:MM` with `HH ≤ 23`?
- Uncertainty is now **first-order in the model** (2026-07-12): decide
  whether `?`/`~` qualifiers enter the milestone-one grammar or arrive in
  the first revision after it.
- EDTF forward-compatibility appendix: confirm each planned EDTF feature
  (`?`, `~`, `X` digits, seasons, intervals, sets) has unambiguous
  syntactic room alongside the designator decision.
