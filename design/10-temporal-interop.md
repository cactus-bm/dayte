# Temporal API interop

Tracks issue [#11 — Integrate with the JavaScript Temporal API](https://github.com/cactus-bm/dayte/issues/11).
Status: **drafting** — dependency posture decided 2026-07-12.

## Decisions

### D1 — Interop lives behind an adapter entry point

(Decided 2026-07-12.) The core package (`dayte`) has **zero runtime
dependencies** and never references `Temporal`. All conversions live in a
separate entry point, `dayte/temporal`, which requires a `Temporal`
implementation to exist — native where the engine ships it, or a
user-supplied polyfill otherwise. Consumers who never touch Temporal pay
nothing; the core's behaviour is identical on every engine.

## Conversion matrix (skeleton — to be completed)

Precision-gated, per the temporal model: no conversion may invent
components under an innocent name.

| Dayte | Temporal type | Status |
|---|---|---|
| `year`, floating | — (via bounds only) | explicit-choice |
| `month`, floating | `Temporal.PlainYearMonth` | lossless |
| `day`, floating | `Temporal.PlainDate` | lossless |
| `hour/minute/second`, floating | `Temporal.PlainDateTime` | lossless* |
| any zoned | `Temporal.Instant` / `ZonedDateTime` | lossless at second precision; explicit-choice below it |
| any + zone context | via widened instant bounds | explicit-choice |

`*` hour/minute precision → `PlainDateTime` zero-fills finer fields in the
Temporal value — decide whether that counts as inventing (bounds-based
alternative) or as an accepted representation limit, and mark the cell
accordingly.

Inbound constructors (`from(...)`) accept `PlainYearMonth`, `PlainDate`,
`PlainDateTime`, `ZonedDateTime`, `Instant`, yielding the honest
corresponding precision and zone state (constructed values — no
`parsed_from`).

The explicit escape hatches are bound-based and loudly named:
`toEarliestInstant()` / `toLatestInstant()` (exclusive end per
[06-range-semantics.md](06-range-semantics.md)).

## Open questions

- Resolve the `*` question above — zero-filled `PlainDateTime` versus
  bounds-only for sub-second-precision values.
- `Temporal.PlainTime`: refuse (no date-less values in the grammar) —
  confirm.
- Minimum supported engines / polyfill recommendation at implementation
  time.
- The parallel Python interop design (`datetime.date`/`datetime` mapping)
  — same matrix philosophy; needs its own issue as agreed in #11.
