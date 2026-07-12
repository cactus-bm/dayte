# Precision model

Tracks issue [#6 — Implement the precision model](https://github.com/cactus-bm/dayte/issues/6).
Status: **drafting** — preservation and truncation decided 2026-07-12.

## Decisions

### D1 — Precision is an ordered enumeration, preserved exactly

`year < month < day < hour < minute < second`. A parsed value's precision
is exactly the precision of its text, and it is preserved through every
operation. No API returns a value of finer stated precision than its input
— refinement (month → day) **does not exist** anywhere in the library,
because it would require inventing components.

### D2 — Deliberate coarsening ships: `truncateTo(precision)`

(Decided 2026-07-12.) Values expose `truncateTo(precision)` for
fine → coarse conversion only (`day → month`, `minute → hour`, …):

- `parse("2025-12-14").truncateTo("month")` equals `parse("2025-12")`
  under structural equality.
- Truncating to the value's own precision returns an equal value;
  requesting a **finer** precision is an error.
- The result is a **constructed** value: `parsed_from` is dropped (the
  result was not parsed from any text), so it serializes in the object /
  canonical form per [09-serialization.md](09-serialization.md).
- Zone context (`tz`) carries over to the result. The zone designator
  parsed from text (e.g. `...T14:30Z` → truncated to day precision) raises
  the question of whether the designator survives date-precision truncation
  — see open questions.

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

- Does a zone designator survive truncation across the date/time boundary
  (second-precision `...Z` value truncated to day precision — is the result
  zoned or floating)?
- Terminology: the API says `precision` throughout — confirm as the single
  sanctioned term (versus granularity/resolution) in the temporal model
  document.
