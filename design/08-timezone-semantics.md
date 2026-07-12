# Timezone semantics

Tracks issue [#9 — Define timezone semantics](https://github.com/cactus-bm/dayte/issues/9).
Status: **drafting** — date/time principle, tzdb zone context, ambiguity
widening, and the mixed-comparison policy decided 2026-07-11.

## Decisions

### D1 — The floating/zoned distinction only bites at time precision

Principle (project owner, 2026-07-11): the floating-versus-zoned comparison
problem **is a problem for times, not dates**.

- **Date-precision values** (year, month, day) are calendar statements.
  They order against other values — including zoned, time-bearing ones — by
  their calendar wyndows, without needing a zone resolved: a date with no
  time sorts **before** a more precise time within/after it when ascending
  (by wyndow start) and **after** it when descending (by wyndow end). No
  error, no guessing — this falls out of comparing by the half-open bounds
  defined in [06-range-semantics.md](06-range-semantics.md).
- **Time-precision values** (hour, minute, second) are where a zone
  genuinely changes which instants are meant; their mixed comparisons are
  governed by D2–D4 below.

Rationale: dates in business logic (invoice dates, deadlines, birthdays)
are meaningful without any zone; forcing zone resolution onto them would
re-import the timestamp-centric mistake Dayte exists to avoid.

### D2 — Zone context comes from the tzdb, and only the tzdb

An earlier sketch allowed a free-form location (lat/long, country, state,
city). That is **removed** (decision 2026-07-11): the optional context a
caller may attach to a value is drawn from the **IANA Time Zone Database**:

- canonically, an **IANA zone identifier** (`Europe/London`,
  `Atlantic/Bermuda`) — the tzdb's design principle (one zone per region
  whose clocks have agreed since 1970) is exactly the distinction Dayte
  needs (London ≠ Lisbon even while their current offsets coincide);
- a **country**, only in the sense the tzdb itself defines one: an ISO
  3166 code mapping to its candidate zone set via `zone1970.tab`.

No cities, no coordinates, no geographic datasets, no resolver plugins.
Zone context is never parsed from the temporal text; it is caller-supplied.
A value parsed from a string can never carry zone context (see
[09-serialization.md](09-serialization.md) — `parsed_from` and zone context
are mutually exclusive by invariant).

### D3 — Ambiguous context widens the wyndow

When zone context names multiple candidate zones (a multi-zone country such
as `US`), the value's wyndow **widens** to span the earliest and
latest possibilities across all candidate zones. Definite predicates
(`isBefore`, `contains`, …) fire only when true in **every** candidate
zone. Dayte represents exactly what is known — never a conventional
"primary" zone.

### D4 — Mixed floating/zoned time comparisons resolve via context, else wall clock

When a floating time value is compared with a zoned time value:

- **Floating value has zone context**: the floating time is interpreted in
  that context's zone(s) — widened per D3 when ambiguous — and the
  comparison is between instant wyndows.
- **Floating value has no context**: the comparison is performed **without
  timezones** — the zoned value participates with its wall-clock (local)
  components; the working assumption is that the floating value was
  recorded in local time. No error is raised and no zone is invented.

Consequences:

- Comparison never throws on mixed operands; the semantics are total.
- Wall-clock comparison of a zoned value deliberately ignores its zone —
  documentation must state this loudly, since two zoned values themselves
  always compare as instants.

### D5 — DST gaps and overlaps widen, like every other ambiguity

(Decided 2026-07-12.) When resolving a floating time in a zone hits a DST
edge:

- **fall-back overlap** (the wall-clock time happened twice): the value's
  wyndow spans both occurrences;
- **spring-forward gap** (the wall-clock time never happened): the wyndow
  collapses to the transition instant where the clocks jumped.

No "earlier/later" reading is ever chosen silently; definite predicates
obey D3's rule (true only when true in every reading).

### D6 — Zone designators exist only at time precision

(Decided 2026-07-12.) A zone designator only makes sense when precision is
hour or finer. The grammar already enforces this for parsed values
(designators attach only to `T`-bearing forms), and truncation preserves
it: crossing into date precision drops the designator
([05-precision-model.md](05-precision-model.md)). Date-precision values
are therefore **always floating** — though they may carry zone *context*
(`tz`), which is a different thing: stated knowledge about where, not a
claim that the calendar day has an offset.

### D7 — Zone context may accompany a zone designator: context adds *where*

(Decided 2026-07-12.) Zone context can be attached to an already-zoned
value. A designator pins the instants but does not identify a place —
`+01:00` is not `Europe/Paris` — so context legitimately records known
place alongside a stated offset. On a zoned value, context **never alters
the wyndow**; it is carried knowledge. (Attaching context still produces a
constructed value — `parsed_from` drops, per the exclusivity invariant.)
No designator-versus-zone conflict check is performed in milestone one;
see open questions.

## Anti-pitfall guarantees (standing, from the temporal model)

- Parsing never consults the host machine's timezone or locale.
- No result depends on where the code runs.
- A floating value is never silently assigned a zone — zone context is
  explicit caller-supplied knowledge, not an environmental guess.

## Open questions

- tzdb data access per language: Python `zoneinfo` (stdlib) and the JS
  environment's ICU/Temporal facilities — confirm neither implementation
  bundles its own tzdb copy, and define behaviour for unknown zone ids
  (tzdb version skew).
- A later validation/lint: flag a designator offset impossible for the
  attached zone context at that wall-clock time (requires tzdb lookup at
  construction — deliberately not in milestone one).
- Bound types: floating values yield floating bounds; zoned or
  context-bearing values yield instant bounds — confirm exact types per
  language.
