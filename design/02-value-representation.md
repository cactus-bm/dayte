# Internal value representation

Two immutable value types, mirrored exactly in Python and TypeScript:
**Dayte** (day-first: year, month, day) and **Tyme** (wall time-of-day:
hour, minute, second, instant). A day-with-time is a Dayte holding an
optional Tyme. Nothing in either representation can express a timestamp:
there is no offset field, no epoch field, and no conversion out to
DateTime types ([10-interpretation-boundary.md](10-interpretation-boundary.md)).

## Two constructors: string, or parts that lead to a string

The public way to make a value has exactly two forms, each accepting an
optional `tz` location context:

- **from a string** — the strict grammar ([03-grammar.md](03-grammar.md))
  parses it; the string is kept verbatim as `text`;
- **from parts** — components down to a chosen statable precision (plus
  optional qualifier); the canonical string is derived immediately and
  becomes `text`.

Every value therefore has a textual form from birth — operation results
such as `truncateTo` are parts-constructed values.

## Field inventory

Dayte:

- `text` — always present: the exact original string, or the canonical
  string derived from parts. Drives JSON form selection
  ([09-serialization.md](09-serialization.md)).
- `precision` — `year | month | day`.
- Stated components down to the precision, nothing deeper.
- `tyme` — optional attached Tyme (present when the text has a `T` part
  or the parts included time components).
- `calendar` — fixed `iso8601` for now; stored for future extensibility.
- `tz` — optional caller-supplied location context drawn from the tzdb:
  an IANA zone identifier, or an ISO 3166 country code standing for its
  tzdb candidate-zone set. Validated against the bundled zone/country
  tables ([08-timezone-semantics.md](08-timezone-semantics.md)); never
  parsed from the temporal text; recorded, not interpreted.
- `qualifier` — optional `?` / `~` / `%`, part of the statement.

Tyme (symmetrical):

- `text` — always present (`"14:30"`).
- `precision` — `hour | minute | second | instant`.
- Stated components down to the precision.
- `tz` — optional location context, as above ("every day at 14:30 in
  Bermuda" is recordable).
- `qualifier` — as above.

All values are **frozen at construction**; every "modification"
(attaching context, truncating precision) returns a new value that keeps
its own correct text.

## Equality is structural: same statement

Two values are equal when their stated components, precision, qualifier,
tz context — and, for Daytes, attached Tyme — all match. Equality is
about what was said, not about the interval it happens to denote and not
about the raw text that said it.

- `parse("2025-12") == parse("2025-12")` — always.
- A month value is never equal to any day value, even a hypothetical
  wyndow twin: differing precision means differing statements.
- A located value is never equal to the same statement unlocated: the
  context is part of the record.

Rationale: extensional (same-wyndow) equality would let values of
different precision collapse together, destroying the human-statement
identity the library exists to preserve; textual equality would make
semantically identical values unequal on a formatting quirk.

Consequences:

- Hashing derives from (components, precision, qualifier, tz, tyme) —
  never from the raw `text`.
- Python `__eq__`/`__hash__` and a TypeScript `equals()` must agree
  vector by vector in the shared conformance corpus (JS `===` remains
  reference identity; the documentation says so).

## Derived values are lazy with memoisation

Wyndow bounds, canonical strings, and other derived values are computed
on first access and cached, so construction stays cheap for bulk parsing.
Memoisation must be invisible: values remain logically immutable
(compute-then-store of an immutable result under the GIL in Python;
closure- or WeakMap-based caches compatible with `Object.freeze` in
TypeScript), and two equal values always produce identical derived
results regardless of cache state. Nothing beyond this is specified about
memory behaviour — interning or pooling of `text` is a private
implementation optimisation, not a design concern.
