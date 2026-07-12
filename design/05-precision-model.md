# Precision model

Precision is what Dayte preserves that other libraries destroy. A parsed
value's precision is exactly the precision of its text, preserved through
every operation. No API returns a value of finer stated precision than
its input — refinement (month → day) **does not exist** anywhere in the
library, because it would require inventing components.

## Statable precisions

The precisions a value can be constructed at, split across the two types:

- **Dayte**: `year`, `month`, `day`.
- **Tyme**: `hour`, `minute`, `second`, `instant`.

A Dayte with an attached Tyme has the Tyme's precision overall. `instant`
is the finest: an exactly pinned wall-time moment, whose wyndow is
zero-width. Instants exist so that wyndow bounds are themselves values
([06-range-semantics.md](06-range-semantics.md)); they are still wall
time, not timestamps.

## The precision ladder

Precision is defined for **any** wyndow as **the finest ladder rung whose
span is at least the wyndow's size**, where a rung fits by its **maximum
possible span** (a `month` fits anything ≤ 31 days; a `year` anything
≤ 366 days) — deterministic and calendar-free. The ladder has
intermediate rungs beyond the statable ones so the measure stays
meaningful for wyndows that don't align to a statable precision
(explicitly bounded wyndows, when they arrive). Coarse → fine:

| Rung | Span |
|---|---|
| `century` | 100 years |
| `half_century` | 50 years |
| `quarter_century` | 25 years |
| `decade` | 10 years |
| `half_decade` | 5 years |
| `year` * | 1 year |
| `half_year` | 6 months |
| `quarter_year` | 3 months |
| `month` * | 1 month |
| `fortnight` | 14 days |
| `week` | 7 days |
| `five_day` | 5 days |
| `three_day` | 3 days |
| `day` * | 24 hours |
| `half_day` | 12 hours |
| `third_day` | 8 hours |
| `quarter_day` | 6 hours |
| `three_hour` | 3 hours |
| `hour` * | 1 hour |
| `half_hour` | 30 minutes |
| `quarter_hour` | 15 minutes |
| `five_minute` | 5 minutes |
| `minute` * | 1 minute |
| `half_minute` | 30 seconds |
| `quarter_minute` | 15 seconds |
| `five_second` | 5 seconds |
| `second` * | 1 second |
| `tenth_second` | 100 ms |
| `hundredth_second` | 10 ms |
| `millisecond` | 1 ms |
| `tenth_millisecond` | 100 µs |
| `ten_microsecond` | 10 µs |
| `microsecond` | 1 µs |
| `instant` * | zero width |

`*` the statable rungs. For statable values the two definitions coincide
(a month value's wyndow is one month); a 30-minute wyndow would report
`half_hour`. A happy alignment for the future: EDTF seasons are exactly
`quarter_year`.

## Deliberate coarsening: `truncateTo(precision)`

Values expose `truncateTo(precision)` targeting the statable rungs, for
fine → coarse conversion only:

- `parse("2025-12-14").truncateTo("month")` equals `parse("2025-12")`
  under structural equality.
- Truncating to the value's own precision returns an equal value;
  requesting a **finer** precision is an error.
- Truncating a Dayte-with-Tyme to `day` or coarser drops the Tyme
  entirely.
- The result is a **parts-constructed** value: its text is the canonical
  string of the truncated components (the original string is not carried
  through), and tz context carries over.

Rationale: truncation discards knowledge — the exact opposite of
inventing it — and "group by month/year" is one of the most common
business needs the library must serve directly.

## Precision propagation

| Capability | Behaviour |
|---|---|
| Wyndow | Width derives from precision ([06-range-semantics.md](06-range-semantics.md)) |
| Comparison | Operates on wyndows, date part first; precision never coerced ([07-comparison-semantics.md](07-comparison-semantics.md)) |
| Serialization | Emits exactly the stated components, never finer ([09-serialization.md](09-serialization.md)) |
| Truncation | Fine → coarse only, statable rungs only |
