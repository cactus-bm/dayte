# Range semantics

Tracks issue [#7 — Implement range semantics](https://github.com/cactus-bm/dayte/issues/7).
Status: **drafting** — boundary convention decided 2026-07-11.

## Decisions

### D1 — Ranges are half-open intervals: `[start, next-period-start)`

Every Dayte's implied range is the half-open interval from the first instant
of its stated period (inclusive) to the first instant of the *following*
period (exclusive).

Examples:

| Value | Range |
|---|---|
| `2025` | `[2025-01-01T00:00:00, 2026-01-01T00:00:00)` |
| `2025-12` | `[2025-12-01T00:00:00, 2026-01-01T00:00:00)` |
| `2025-12-14` | `[2025-12-14T00:00:00, 2025-12-15T00:00:00)` |
| `2025-12-14T14` | `[2025-12-14T14:00:00, 2025-12-14T15:00:00)` |
| `2025-12-14T14:30` | `[2025-12-14T14:30:00, 2025-12-14T14:31:00)` |
| `2025-12-14T14:30:12` | `[2025-12-14T14:30:12, 2025-12-14T14:30:13)` |

Rationale:

- No "last representable instant" problem: `23:59:59.999…` forces an
  arbitrary sub-second resolution choice; an exclusive upper bound does not.
- Adjacent periods compose exactly: December's end *is* January's start, so
  a year tiles perfectly into its months, days, and seconds.
- Matches the interval convention of Temporal, java.time, and most interval
  arithmetic, easing interop.

Consequences:

- The API's "latest possible instant" is expressed as an **exclusive end**;
  naming must make this impossible to misread (see open questions).
- Adjacent values (e.g. `2025-12-14` and `2025-12-15`) share a boundary
  instant but do **not** overlap — `overlaps` must be defined against the
  half-open semantics and tested for exactly this case.
- A second-precision value still denotes a one-second interval, not an
  instant.

## Open questions

- Naming: `.start`/`.end`? `.earliest`/`.limit`? Does a convenience
  "last instant at resolution r" accessor ship for display purposes?
- What type are the bounds: floating values yield floating bounds, zoned
  values yield instants (to be confirmed alongside
  [08-timezone-semantics.md](08-timezone-semantics.md)).
- Sub-second resolution where bounds meet language-native types
  (milliseconds in JS, microseconds in Python, nanoseconds in Temporal).
