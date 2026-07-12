# The interpretation boundary

**Dayte records; a separate library interprets.** This document defines
the boundary — what dayte will never do, and where that work lives
instead.

## Not convertible, by design

Daytes are not convertible to DateTimes, timestamps, epochs, or timeline
instants — in either language, under any name. This is not a missing
feature; it is the design (James Robinson): a library whose purpose is
faithful day-first recording must make timestamp use actively hard, not
offer a polite gateway to it. Every conversion method would be an
invitation to collapse a careful wall-time record into exactly the kind
of fabricated instant the manifesto exists to argue against.

Concretely, dayte ships:

- no `toDateTime()`, `toInstant()`, `toEpoch()`, or equivalents;
- no Temporal surface (no conversions to or from `Temporal` types — the
  original Temporal-integration issue was closed on this basis;
  recording from a `Temporal.PlainDate` is a one-liner through the parts
  constructor);
- no Python `datetime` surface, for the same reason;
- no tzdb rules — only the tiny identity tables used to validate `tz`
  context ([08-timezone-semantics.md](08-timezone-semantics.md));
- bounds that stay inside the type system: `wyndowStart`/`wyndowEnd`
  return instant-precision values, not foreign types
  ([06-range-semantics.md](06-range-semantics.md)).

## What interpretation means

Interpretation is any question about what a recorded statement *means*
beyond its own terms:

- **Timeline meaning** — which instants does `2026-03-29T01:30` located
  in `Europe/London` denote? (Requires tzdb rules; hits DST gaps and
  overlaps; a country context like `US` requires widening across ~30
  candidate zones.)
- **Civic meaning** — is `2026-07-04` a business day? A public holiday?
  In which jurisdiction? The day is the fundamental unit of exactly these
  questions, and they are inherently political and regional — data that
  changes by legislation, not by mathematics.
- **Ecosystem bridging** — producing `Temporal.ZonedDateTime` /
  `Instant` values, or Python `datetime` values, from located records.

All of it belongs to the future **interpretation library**, tracked as
[issue #15](https://github.com/cactus-bm/dayte/issues/15). Its inputs
are recorded Daytes and Tymes (wall time + location context); its outputs
are timeline and civic facts; it never mutates the records. tzdb rules
come from the platform there too (Python `zoneinfo`; the JS engine's ICU
/ Temporal), never bundled.

## Why the boundary is drawn here

- **Fidelity** — a recording library that also interprets will be asked
  to "just" convert, and every conversion is a chance to invent. Refusing
  wholesale is simpler to reason about than policing a matrix of allowed
  cases.
- **Volatility isolation** — tzdb rules and holiday calendars change on
  political timetables. The recording library stays still while the
  interpretation library tracks the world.
- **Precedent** — the industry's wall-time/timeline split (java.time,
  Temporal) proved the two worlds must be distinct types; Dayte takes the
  next step and makes them distinct libraries.
