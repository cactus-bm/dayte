# Precision model

Tracks issue [#6 — Implement the precision model](https://github.com/cactus-bm/dayte/issues/6).
Status: **drafting** — preservation and truncation decided 2026-07-12.

## Decisions

### D1 — Precision is an ordered enumeration, preserved exactly

A parsed value's precision is exactly the precision of its text (one of
the six **textual** rungs: `year`, `month`, `day`, `hour`, `minute`,
`second`), and it is preserved through every operation. No API returns a
value of finer stated precision than its input — refinement (month → day)
**does not exist** anywhere in the library, because it would require
inventing components.

### D1a — The precision ladder, and precision as wyndow scale

(Decided 2026-07-12.) Precision is defined as **the finest ladder rung
whose span is at least the size of the value's wyndow**. The ladder has
intermediate rungs beyond the six textual ones so the measure stays
meaningful for wyndows that don't align to a textual precision (widened
wyndows today; whatever the future brings). Coarse → fine:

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

`*` the six textual rungs — the only ones the grammar can state and the
only ones a constructed-from-parts value can have. For textual values the
two definitions coincide (a month value's wyndow is one month); a
30-minute wyndow would report `half_hour`.

A happy alignment for the future: EDTF seasons are exactly
`quarter_year`.

### D2 — Deliberate coarsening ships: `truncateTo(precision)`

(Decided 2026-07-12.) Values expose `truncateTo(precision)` for
fine → coarse conversion only (`day → month`, `minute → hour`, …):

- `parse("2025-12-14").truncateTo("month")` equals `parse("2025-12")`
  under structural equality.
- Truncating to the value's own precision returns an equal value;
  requesting a **finer** precision is an error.
- The result is a **parts-constructed** value: its text is the canonical
  string of the truncated components (the original string is not carried
  through), per [09-serialization.md](09-serialization.md).
- Zone context (`tz`) carries over to the result.
- **Zone designators exist only at time precision** (decided 2026-07-12):
  truncating a zoned value to day or coarser drops the designator — the
  result is **floating**, because a timezone no longer makes sense once
  precision is coarser than an hour. Truncation *within* time precisions
  (second → minute, minute → hour) keeps the designator.

Rationale: truncation discards knowledge, the exact opposite of inventing
it, so it is philosophically safe; and "group by month/year" is one of the
most common business needs the library must serve directly.

## Precision propagation (to be completed as sibling docs settle)

| Capability | Behaviour |
|---|---|
| Wyndow | Wyndow width derives from precision ([06-range-semantics.md](06-range-semantics.md)) |
| Comparison | Operates on wyndows; precision never coerced ([07-comparison-semantics.md](07-comparison-semantics.md)) |
| Serialization | Emits exactly the stated components, never finer ([09-serialization.md](09-serialization.md)) |
| Truncation | Fine → coarse only (D2) |

## Open questions

- Ladder-fit for calendar-variable rungs: a `month` spans 28–31 days and a
  `year` 365–366 — define whether a wyndow "fits" a rung by the rung's
  maximum span, minimum span, or a calendar-aware test (proposal:
  maximum).
- Does `truncateTo` accept only the six textual rungs (its result must be
  a stateable component value), or any rung (producing explicit-wyndow
  values)? Proposal: textual rungs only in milestone one.
- Terminology: the API says `precision` throughout — confirm as the single
  sanctioned term (versus granularity/resolution) in the temporal model
  document.
