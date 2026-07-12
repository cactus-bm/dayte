# The Dayte temporal model

## The definition

> **A Dayte is a contextual record of *when* that acknowledges
> uncertainty, preserves accuracy and does not invent precision.**

— James Robinson

Unpacking each word deliberately:

- **record** — a Dayte preserves a statement someone made, not a point on
  a physical timeline; what was said is the identity of the value
  (structural equality, text round-tripping).
- **contextual** — a record may carry explicit context beyond its text:
  a tzdb zone context locating the wall clock
  ([08-timezone-semantics.md](08-timezone-semantics.md)). Context is
  always supplied knowledge, never guessed — and it is recorded, not
  interpreted ([10-interpretation-boundary.md](10-interpretation-boundary.md)).
- **of when** — a Dayte records something that happened at a particular
  **conceptual moment**. The event is not smeared across a period; it is
  merely that *when it happened is not fully known*. The record's
  **wyndow** is the period of time it represents: the half-open interval
  within which the moment lies
  ([06-range-semantics.md](06-range-semantics.md)). All reasoning
  (comparison, overlap, containment) derives from the wyndow. In an ideal
  world the wyndow would be a continuous probability distribution over
  moments; the interval is that ideal's practical form — its support —
  with no distribution imposed on it, and none promised.
- **acknowledges uncertainty** — not knowing is a first-class state, never
  an error to paper over; it is the very nature of a Dayte that the moment
  may be known only coarsely. A month-precision value honestly admits a
  month-wide wyndow, and the EDTF qualifiers (`?` uncertain,
  `~` approximate, `%` both) are a first-order part of the model, letting
  the record itself state that its content is dubious or estimated. Dayte
  says less rather than guessing more.
- **preserves accuracy** — what is known is kept exactly: the text, the
  stated components, the qualifier, the attached context.
- **does not invent precision** — what is *not* known is never fabricated:
  no fabricated midnights or first-of-months, no assumed timezone, no
  silent precision upgrades.

Note the deliberate distinction: **accuracy** is faithfulness to what was
stated; **precision** is how fine the statement is. Dayte maximises the
former and refuses to inflate the latter.

## The day is the fundamental unit

Dayte is a **day-first** library. Most business statements — invoice
dates, deadlines, birthdays, contract effect — live at day precision or
coarser, and everything a Dayte records is recorded on a **wall-time
basis**. Consequently:

- The model splits date and time at the top level into **two types**:
  **Dayte** (the day and coarser: year, month, day) and **Tyme** (wall
  time-of-day: hour, minute, second, instant). A day-with-time is a Dayte
  carrying an optional Tyme; a bare Tyme ("every day at 14:30") is a
  first-class value of its own.
- **Timezones are not recordable.** There are no zone designators — no
  `Z`, no offsets — anywhere in the model or grammar. A value bearing an
  offset is a timestamp, and **Dayte is not a timestamp library**: it is
  the wrong tool for timestamps and deliberately makes using it for them
  hard. The only zone-ish datum is the optional **tz location context**:
  where the wall clock was, recorded but never interpreted.
- Comparisons are always **date-sorted before time-sorted**
  ([07-comparison-semantics.md](07-comparison-semantics.md)).
- **Daytes are not convertible to DateTimes, timestamps, or timeline
  instants — by design.** Turning a located wall time into timeline
  facts, or a day into civic facts (public holidays, business days —
  inherently political and regional), is *interpretation*, and belongs to
  a separate future library
  ([10-interpretation-boundary.md](10-interpretation-boundary.md)).

## One moment or a period: Dayte and Raynge

Two ideas that timestamp-centric APIs blur are kept strictly apart:

- **A Dayte reflects something that happened at a particular conceptual
  moment** — it is merely that *when* it happened is not (fully) known.
  Its wyndow is the period of time it represents: the bounds on when that
  moment could have been. The Dayte itself is never a period; its wyndow
  is one.
- **A Raynge is the period of time between two Daytes** — its bounds are
  the bounds of their respective wyndows: the Raynge runs from the start
  of the first Dayte's wyndow to the end of the second's (each end
  recorded with its own precision, context, and uncertainty). Periods,
  durations-in-place, and "from X to Y" semantics belong to Raynge, a
  composed future type ([issue #13](https://github.com/cactus-bm/dayte/issues/13)),
  not to Dayte.

The distinction is **conceptual, not syntactic**. EDTF interval text such
as `2019/2023` does not by itself denote a Raynge:

- recording one event whose moment is unknown **within fixed bounds**
  ("emigrated sometime between 2019 and 2023") is a **Dayte** — a wyndow
  stated explicitly rather than derived from a single period's precision;
- recording something that **continued** across that time ("employed from
  2019 to 2023") is a **Raynge**.

The same text can express either; which type is being recorded is the
caller's declaration, never an inference from syntax. Explicitly bounded
wyndows are future grammar work; milestone one derives every wyndow from
precision.

## What a Dayte preserves

- Its text: the original representation byte-for-byte when parsed from a
  string, the canonical string when built from parts.
- The stated precision — for a Dayte: `year | month | day`; for a Tyme:
  `hour | minute | second | instant`.
- The stated components — populated only down to the stated precision.
- The uncertainty qualifier (`?`/`~`/`%`), when stated.
- Caller-supplied tz location context — optional on any value.

## What a Dayte refuses

- Components finer than the stated precision.
- Timestamps: zone designators and offsets are unrepresentable; nothing
  converts to a DateTime or an instant on the timeline.
- A timezone that was not supplied: context is explicit knowledge, and
  even then it is recorded, never silently applied.
- Any dependence on the host environment: parsing and semantics never
  consult the machine's clock, timezone, or locale.

## Core invariants (binding on every implementation)

1. Values are immutable — frozen at construction; all operations return
   new values.
2. `parse(s)` followed by serialization yields `s` exactly.
3. Every value denotes a half-open wyndow `[start, end)` with
   `start ≤ end`, and `start = end` exactly when the value has `instant`
   precision; the bounds are pure functions of the value.
4. All comparison behaviour derives from the wyndows — date part before
   time part — never from invented data.
5. Every value carries a textual form from construction: the string it
   was parsed from, or the canonical string of the parts it was built
   from. Context is knowledge alongside that text, never a replacement
   for it.
6. Structural equality: same stated components + precision + qualifier +
   tz context (+ attached Tyme, for a Dayte) ⇔ equal; hashing agrees.
7. The Python and TypeScript implementations exhibit identical semantics
   for identical inputs (enforced by the shared conformance corpus).

## Terminology

- **Dayte** — the day-first type: year, month, or day precision, with an
  optional attached Tyme.
- **Tyme** — the wall time-of-day type: hour, minute, second, or instant
  precision; first-class on its own.
- **wyndow** — the period of time represented by a value: the half-open
  interval within which its moment lies. The sanctioned prose term (never
  "range").
- **instant** — the finest precision: an exactly pinned wall-time moment
  (zero-width wyndow). Still wall time — not a timestamp.
- **Raynge** — the future two-Dayte period type.
- **precision** is the sanctioned term (not granularity, not resolution);
  **accuracy** refers to faithfulness of preservation, per the definition.
- **located** — carrying tz context; **unlocated** — not. (There is no
  "zoned"; nothing carries an offset.)
