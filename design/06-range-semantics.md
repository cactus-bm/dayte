# Wyndow semantics

## The wyndow

A **wyndow** is the period of time represented by a value: the half-open
interval within which its one conceptual moment lies. The value records
the moment; the wyndow is the period that bounds when it could have been
— the value itself is never a period, but its wyndow is one.

A **Raynge** is the period of time between two Daytes, its bounds being
the bounds of their respective wyndows: from the start of the first
Dayte's wyndow to the end of the second's (so `Raynge(2019, 2023)` runs
`[2019-01-01, 2024-01-01)`). Raynge is a future type
([01-temporal-model.md](01-temporal-model.md)).

In the ideal, a wyndow would be a continuous probability distribution
over moments; the interval is that ideal's practical form — its support —
and nothing more is promised.

A wyndow is not definitionally tied to a single period's precision: in
milestone one every wyndow is **derived** from precision, but the model
admits **explicitly stated** wyndow bounds later (EDTF interval text such
as `2019/2023` read as "one moment, somewhere between fixed bounds").

The prose term is **wyndow** everywhere; "range" is retired (it invites
reading a value as a period).

## Half-open intervals: `[start, next-period-start)`

Every wyndow runs from the first moment consistent with its statement
(inclusive) to the first moment no longer consistent with it (exclusive).

| Value | Wyndow |
|---|---|
| `2025` | `[2025-01-01T00:00:00, 2026-01-01T00:00:00)` |
| `2025-12` | `[2025-12-01T00:00:00, 2026-01-01T00:00:00)` |
| `2025-12-14` | `[2025-12-14T00:00:00, 2025-12-15T00:00:00)` |
| `2025-12-14T14` | `[2025-12-14T14:00:00, 2025-12-14T15:00:00)` |
| `2025-12-14T14:30` | `[2025-12-14T14:30:00, 2025-12-14T14:31:00)` |
| `2025-12-14T14:30:12` | `[2025-12-14T14:30:12, 2025-12-14T14:30:13)` |

A bare Tyme's wyndow is the same shape within a generic, unanchored day:
`14:30` spans `[14:30:00, 14:31:00)` of any day.

Rationale:

- No "last representable instant" problem: `23:59:59.999…` forces an
  arbitrary sub-second resolution choice; an exclusive upper bound does
  not.
- Adjacent wyndows compose exactly: December's exclusive end *is*
  January's start, so a year tiles perfectly into its months, days, and
  seconds.
- Matches the interval convention of Temporal, java.time, and most
  interval arithmetic.

Consequences:

- The "latest possible moment" is an **exclusive end**; the accessor
  naming keeps that unmissable (below).
- Values with adjacent wyndows (`2025-12-14` and `2025-12-15`) share a
  boundary moment but do **not** overlap — `overlaps` is defined against
  the half-open semantics and tested for exactly this case.
- A second-precision value still admits a one-second wyndow; only an
  `instant` pins the moment exactly.

## Bounds are values: instants

`wyndowStart` and `wyndowEnd` (Python: `wyndow_start` / `wyndow_end`)
return **Daytes at `instant` precision** — the earliest most-precise
value supported, still wall time:

- `Dayte("2026").wyndowStart` → the instant `2026-01-01T00:00:00`;
- `Dayte("2026").wyndowEnd` → the instant `2027-01-01T00:00:00`.

Nothing ever leaves the type system: bounds are not DateTimes, epochs, or
foreign types ([10-interpretation-boundary.md](10-interpretation-boundary.md)).
A bare Tyme's bounds are Tymes at `instant` precision.

An instant's wyndow is **zero-width**: `start = end = t`, the one case
where the general invariant `start ≤ end` holds with equality; an
instant's own bounds are itself. Predicates treat an instant as the
singleton moment `t` — it is contained in `[a, b)` iff `a ≤ t < b`. In
milestone one every derived bound lands on a whole second, so instants
are whole-second moments; the ladder's sub-second rungs stand ready for
whatever the future states more finely.
