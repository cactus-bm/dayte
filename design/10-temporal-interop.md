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
| `second`, floating | `Temporal.PlainDateTime` | lossless |
| `hour`/`minute`, floating | via bounds accessors | explicit-choice |
| any zoned | `Temporal.Instant` / `ZonedDateTime` | lossless at second precision; explicit-choice below it |
| any + zone context | via widened instant bounds | explicit-choice |

(Decided 2026-07-12.) No innocent `toPlainDateTime()` exists for hour- or
minute-precision values: zero-filling under an innocent name is inventing.
Callers take an explicitly named bound (e.g. `toEarliestPlainDateTime()` —
the wyndow start, which equals the zero-filled value, but the name shows
the choice). Second precision maps losslessly (every stated component maps
1:1; see open questions for the sub-second nuance).

Inbound constructors (`from(...)`) accept `PlainYearMonth`, `PlainDate`,
`PlainDateTime`, `ZonedDateTime`, `Instant`, yielding the honest
corresponding precision and zone state (parts-constructed values whose
text is the canonical form).

The explicit escape hatches are bound-based and loudly named:
`toEarliestInstant()` / `toLatestInstant()` (exclusive end per
[06-range-semantics.md](06-range-semantics.md)).

## Open questions

- The sub-second nuance of the lossless `second` cell: `PlainDateTime`
  carries nanosecond zeros where a Dayte honestly has a one-second wyndow
  — accept as a representation limit (recommended) or push seconds through
  bounds accessors too?
- `Temporal.PlainTime`: refuse (no date-less values in the grammar) —
  confirm.
- Minimum supported engines / polyfill recommendation at implementation
  time.
- The parallel Python interop design (`datetime.date`/`datetime` mapping)
  — same matrix philosophy; needs its own issue as agreed in #11.
