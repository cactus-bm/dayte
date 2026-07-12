# Wyndow semantics

Tracks issue [#7 — Implement range semantics](https://github.com/cactus-bm/dayte/issues/7).
Status: **drafting** — boundary convention decided 2026-07-11; wyndow
interpretation decided 2026-07-12.

## Decisions

### D1 — A Dayte's wyndow is the period of time it represents

(Decided 2026-07-12.) A **wyndow** is the period of time represented by a
Dayte: the half-open interval within which its one conceptual moment lies.
The Dayte records the moment; the wyndow is the period that bounds when it
could have been — the Dayte itself is never a period, but its wyndow is
one.

A **Raynge** is the period of time between two Daytes, its bounds being
the bounds of their respective wyndows: from the start of the first
Dayte's wyndow to the end of the second's (so `Raynge(2019, 2023)` runs
`[2019-01-01, 2024-01-01)`). Raynge is a future type outside this
milestone (see [01-temporal-model.md](01-temporal-model.md), D2).

In the ideal, a wyndow would be a continuous probability distribution over
moments; milestone one implements its support — the interval — and imposes
no distribution on it.

A wyndow is not definitionally tied to a single period's precision: in
milestone one every wyndow is **derived** (precision plus widening), but
the model admits **explicitly stated** wyndow bounds later (EDTF interval
text such as `2019/2023` read as "one moment, somewhere between fixed
bounds" — see [01-temporal-model.md](01-temporal-model.md), D2).

The prose term is **wyndow** everywhere; "range" is retired (it invites
reading a Dayte as a period).

### D2 — Wyndows are half-open intervals: `[start, next-period-start)`

Every Dayte's wyndow runs from the first moment consistent with its
statement (inclusive) to the first moment no longer consistent with it
(exclusive).

Examples:

| Value | Wyndow |
|---|---|
| `2025` | `[2025-01-01T00:00:00, 2026-01-01T00:00:00)` |
| `2025-12` | `[2025-12-01T00:00:00, 2026-01-01T00:00:00)` |
| `2025-12-14` | `[2025-12-14T00:00:00, 2025-12-15T00:00:00)` |
| `2025-12-14T14` | `[2025-12-14T14:00:00, 2025-12-14T15:00:00)` |
| `2025-12-14T14:30` | `[2025-12-14T14:30:00, 2025-12-14T14:31:00)` |
| `2025-12-14T14:30:12` | `[2025-12-14T14:30:12, 2025-12-14T14:30:13)` |

Rationale:

- No "last representable instant" problem: `23:59:59.999…` forces an
  arbitrary sub-second resolution choice; an exclusive upper bound does
  not.
- Adjacent wyndows compose exactly: December's exclusive end *is*
  January's start, so a year tiles perfectly into its months, days, and
  seconds.
- Matches the interval convention of Temporal, java.time, and most
  interval arithmetic, easing interop.

Consequences:

- The "latest possible moment" is expressed as an **exclusive end**;
  naming must make this impossible to misread (see open questions).
- Values with adjacent wyndows (e.g. `2025-12-14` and `2025-12-15`) share
  a boundary instant but do **not** overlap — `overlaps` is defined
  against the half-open semantics and tested for exactly this case.
- A second-precision value still admits a one-second wyndow: even at the
  grammar's finest precision, the moment is not pinned exactly.
- Zone-context ambiguity and DST edges **widen** the wyndow
  ([08-timezone-semantics.md](08-timezone-semantics.md)); widening changes
  the bounds, never the nature of the value.

### D3 — Bound accessors: `wyndowStart` / `wyndowEnd`

(Decided 2026-07-12.) The bounds are exposed as **`wyndowStart`** and
**`wyndowEnd`** (Python: `wyndow_start` / `wyndow_end`). The names own the
project's term, and "end" reads naturally as exclusive per D2. No
"last moment at resolution r" display helper ships in milestone one.

## Open questions

- What type the bounds are: floating values yield floating bounds; zoned
  or context-bearing values yield instants (confirm exact types per
  language, with
  [08-timezone-semantics.md](08-timezone-semantics.md)).
- Sub-second resolution where bounds meet language-native types
  (milliseconds in JS, microseconds in Python, nanoseconds in Temporal).
