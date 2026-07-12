# Timezone semantics

Dayte's timezone stance in one sentence: **everything recorded is wall
time, and the only zone-ish datum is *where the wall clock was* —
recorded, never interpreted.**

## No timestamps, no offsets

Zone designators (`Z`, `+04:00`) are unrepresentable: not in the grammar,
not in the representation. A value bearing an offset is a timestamp, and
Dayte is not a timestamp library — it is the wrong tool for timestamps
and deliberately makes using it for them hard. This is the industry's
wall-time/timeline split (java.time's `Local*` versus `Instant`,
Temporal's `Plain*` versus `ZonedDateTime`) taken to its honest
conclusion: Dayte implements only the wall-time side
([01-temporal-model.md](01-temporal-model.md)).

This dissolves the classic pitfalls by construction rather than by
discipline:

- parsing never consults the host machine's timezone or locale;
- no result depends on where the code runs;
- no value is ever silently coerced to UTC or to a local zone — there is
  nothing to coerce to.

## Location context: `tz`

A value may carry an optional **location context** — knowledge of where
the wall clock was — drawn from the IANA Time Zone Database:

- canonically, an **IANA zone identifier** (`Europe/London`,
  `Atlantic/Bermuda`) — the tzdb's design principle (one zone per region
  whose clocks have agreed since 1970) is exactly the distinction needed:
  London ≠ Lisbon even while their current offsets coincide;
- or a **country**, in the only sense the tzdb defines one: an ISO 3166
  code standing for its candidate zone set (`zone1970.tab`).

Context is caller-supplied — the optional `tz` argument on both
constructor forms, or attached later (a new value with the same text plus
the context). It is never parsed from the temporal text, participates in
structural equality (a located statement is a different record from an
unlocated one), and rides in the JSON object form
([09-serialization.md](09-serialization.md)).

Dayte bundles only the tiny tzdb **identity tables** — the zone id list
(a few hundred entries) and the country→zones mapping, a few kilobytes —
to validate context at construction (an unknown id is an error, never a
guess). It bundles **no tzdb rules**: no offset histories, no DST
transitions.

## Interpretation happens elsewhere

What a located wall time means on the physical timeline — resolving
`Europe/London` rules, widening a multi-zone country like `US` to an
honest instant envelope, handling DST gaps and overlaps — is
**interpretation**, and belongs to the separate interpretation library
([10-interpretation-boundary.md](10-interpretation-boundary.md),
[issue #15](https://github.com/cactus-bm/dayte/issues/15)). Core
comparisons therefore ignore context entirely and compare wall-clock
wyndows, date part before time part
([07-comparison-semantics.md](07-comparison-semantics.md)); the working
assumption of a wall-time record is that it was recorded in local time.
