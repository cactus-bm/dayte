# Timezone semantics

Tracks issue [#9 — Define timezone semantics](https://github.com/cactus-bm/dayte/issues/9).
Status: **drafting** — date/time principle, the location concept, and the
mixed-comparison policy decided 2026-07-11.

## Decisions

### D1 — The floating/zoned distinction only bites at time precision

Principle (project owner, 2026-07-11): the floating-versus-zoned comparison
problem **is a problem for times, not dates**.

- **Date-precision values** (year, month, day) are calendar statements.
  They order against other values — including zoned, time-bearing ones — by
  their calendar ranges, without needing a zone resolved: a date with no
  time sorts **before** a more precise time within/after it when ascending
  (by range start) and **after** it when descending (by range end). No
  error, no guessing — this falls out of comparing by the half-open bounds
  defined in [06-range-semantics.md](06-range-semantics.md).
- **Time-precision values** (hour, minute, second) are where a zone
  genuinely changes which instants are meant; their mixed comparisons are
  governed by D2/D3 below.

Rationale: dates in business logic (invoice dates, deadlines, birthdays)
are meaningful without any zone; forcing zone resolution onto them would
re-import the timestamp-centric mistake Dayte exists to avoid.

### D2 — A Dayte may carry an optional **location**

Beyond the zone designator parsed from text, a Dayte has an optional
caller-supplied **location**, which may be expressed as any of:

- a latitude/longitude pair;
- a country;
- a state/region;
- a city;
- a timezone identifier.

The location is never parsed from the temporal text — it is contextual
knowledge the caller attaches ("this date was recorded in Bermuda"). It
applies to date-precision values as well as time-precision ones, replacing
the earlier "locale" sketch.

### D3 — Mixed floating/zoned time comparisons resolve via location, else wall clock

When a floating time value is compared with a zoned time value:

- **If the floating value has a location**: the floating time is
  interpreted in that location's timezone, and the comparison is between
  the resulting instants.
- **If the floating value has no location**: the comparison is performed
  **without timezones** — the zoned value participates with its wall-clock
  (local) components; the working assumption is that the floating value
  was recorded in local time. No error is raised and no zone is invented.

Consequences:

- Comparison never throws on mixed operands; the semantics are total and
  documented.
- Resolving a location to a timezone becomes a real capability of the
  library (see open questions — resolution data and ambiguity policy).
- Wall-clock comparison of a zoned value deliberately ignores its zone; the
  documentation must state this loudly, since two zoned values themselves
  always compare as instants.

## Anti-pitfall guarantees (standing, from the temporal model)

- Parsing never consults the host machine's timezone or locale.
- No result depends on where the code runs.
- A floating value is never silently assigned a zone — a location is
  explicit caller-supplied context, not an environmental guess.

## Open questions

- **Location → timezone resolution**: lat/long and city/country resolution
  requires geographic data far beyond a datetime core. Pluggable resolver
  interface with a tiny built-in for timezone-id locations? Where do the
  data tables live (optional package)?
- **Ambiguous locations**: a country or state spanning multiple zones
  (USA, Russia) — error, require finer location, or produce a widened
  instant range covering all candidate zones?
- Does a location on a **zoned** value ever do anything (e.g. conflict
  detection between designator and location)?
- Bound types: floating values yield floating bounds; zoned (or
  located-floating) values yield instants — confirm exact types per
  language.
- DST: location-resolved zones are IANA-style and bring DST gap/overlap
  cases into scope earlier than expected — define the policy or explicitly
  defer it.
