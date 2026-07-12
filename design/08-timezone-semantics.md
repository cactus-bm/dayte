# Timezone semantics

Tracks issue [#9 — Define timezone semantics](https://github.com/cactus-bm/dayte/issues/9).
Status: **drafting** — the date/time principle recorded 2026-07-11; the
time-vs-time policy is the next decision due.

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
  genuinely changes which instants are meant, so mixing floating and zoned
  time values needs an explicit policy (open question O1 below).
- A date-only value may conceptually carry a **locale association** that
  could imply a timezone; whether that association is stored on the value
  is open (O2).

Rationale: dates in business logic (invoice dates, deadlines, birthdays)
are meaningful without any zone; forcing zone resolution onto them would
re-import the timestamp-centric mistake Dayte exists to avoid.

## Anti-pitfall guarantees (standing, from the temporal model)

- Parsing never consults the host machine's timezone or locale.
- No result depends on where the code runs.
- A floating value is never silently assigned a zone.

## Open questions

- **O1 — time-vs-time mixing**: when a floating time value meets a zoned
  time value in a comparison, what happens? Candidates: refuse with an
  error until the caller resolves the floating value; accept an explicit
  zone parameter on the comparison; or definite-predicates-return-false.
- **O2 — locale on dates**: should a Dayte optionally carry a stated
  locale/zone association for date-precision values (not from the text,
  supplied by the caller), and if so does it affect bounds when the date is
  asked for instant bounds?
- Bound types: floating values yield floating bounds; zoned values yield
  instants — confirm and specify the exact types per language.
- DST: fixed offsets defer DST ambiguity; record where gap/overlap policy
  will live when IANA names arrive.
