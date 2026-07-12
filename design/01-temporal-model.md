# The Dayte temporal model

Tracks issue [#2 — Define the Dayte temporal model](https://github.com/cactus-bm/dayte/issues/2).
Status: **drafting** — core framing decided 2026-07-12.

## Decisions

### D1 — The definition

> **A Dayte is a contextual record of *when* that acknowledges
> uncertainty, preserves accuracy and does not invent precision.**

(Project owner, 2026-07-12 — the canonical framing sentence.)

Unpacking each word deliberately:

- **record** — a Dayte preserves a statement someone made, not a point on
  a physical timeline; what was said is the identity of the value
  (structural equality, `parsed_from` round-tripping).
- **contextual** — a record may carry explicit context beyond its text:
  today, tzdb zone context
  ([08-timezone-semantics.md](08-timezone-semantics.md)); later, EDTF
  qualifications. Context is always supplied knowledge, never guessed.
- **of when** — a Dayte records something that happened at a particular
  **conceptual moment**. The event is not smeared across a period; it is
  merely that *when it happened is not fully known*. The record's
  **wyndow** is the period of time it represents: the half-open interval
  within which the moment lies
  ([06-range-semantics.md](06-range-semantics.md)). All reasoning
  (comparison, overlap, containment) derives from the wyndow. In an ideal
  world the wyndow would be a continuous probability distribution over
  moments; the interval is that ideal's practical form — its support —
  with no distribution imposed on it.
- **acknowledges uncertainty** — not knowing is a first-class state, never
  an error to paper over; it is the very nature of a Dayte that the moment
  may be known only coarsely. A month-precision value honestly admits a
  month-wide wyndow; where knowledge is ambiguous (a multi-zone country
  as context, a DST overlap), the wyndow **widens** to cover every
  reading, and definite predicates answer only what is true in all of
  them. Dayte says less rather than guessing more — and EDTF-style
  qualifiers (`?` uncertain, `~` approximate) are a first-order part of
  the model, letting the record itself state that its content is dubious
  or estimated.
- **preserves accuracy** — what is known is kept exactly: the text, the
  stated components, the stated zone, the attached context.
- **does not invent precision** — what is *not* known is never fabricated:
  no fabricated midnights or first-of-months, no assumed timezone, no
  silent precision upgrades.

Note the deliberate distinction: **accuracy** is faithfulness to what was
stated; **precision** is how fine the statement is. Dayte maximises the
former and refuses to inflate the latter.

### D2 — A Dayte is one moment; a Raynge is a period

(Decided 2026-07-12.) Two ideas that timestamp-centric APIs blur are kept
strictly apart:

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
  composed future type, not to Dayte.

Consequently the library does **not** need interval-values inside Dayte
itself: what earlier drafts called a value's "range" is its wyndow, and
period-shaped data is a Raynge of two Daytes. (Raynge is future work — not
one of the eleven milestone issues.)

The distinction is **conceptual, not syntactic** (clarified 2026-07-12).
EDTF interval text such as `2019/2023` does not by itself denote a Raynge:

- recording one event whose moment is unknown **within fixed bounds**
  ("emigrated sometime between 2019 and 2023") is a **Dayte** — a wyndow
  stated explicitly rather than derived from a single period's precision;
- recording something that **continued** across that time ("employed from
  2019 to 2023") is a **Raynge**.

The same text can express either; which type is being recorded is the
caller's declaration, never an inference from syntax. Explicitly bounded
wyndows are future grammar work; milestone one derives every wyndow from
precision (plus widening).

## What a Dayte preserves

- The original textual representation, byte-for-byte (`parsed_from`), when
  the value was parsed.
- The stated precision: `year | month | day | hour | minute | second`.
- The stated components — populated only down to the stated precision.
- The zone designator, only if one was stated in the text.
- The uncertainty qualifier (`?`/`~`), when stated.
- Caller-supplied zone context (tzdb) — optional on any value.

## What a Dayte refuses to invent

- Components finer than the stated precision.
- A timezone that was not stated or supplied.
- A single reading of an ambiguous situation (multi-zone country, DST
  overlap) — ambiguity widens the interval instead.
- Any dependence on the host environment: parsing and semantics never
  consult the machine's clock, timezone, or locale.

## Core invariants (binding on every implementation)

1. Values are immutable — frozen at construction; all operations return
   new values.
2. `parse(s)` followed by serialization yields `s` exactly.
3. Every value denotes a half-open wyndow `[start, end)` with
   `start < end`; its bounds are pure functions of the value.
4. All comparison behaviour derives from the wyndows plus stated
   precision — never from invented data.
5. Every value carries a textual form from construction: the string it
   was parsed from, or the canonical string of the parts it was built
   from. Zone context is knowledge alongside that text, never a
   replacement for it.
6. Structural equality: same stated components + precision + zone state +
   uncertainty qualifier + zone context ⇔ equal; hashing agrees.
7. The Python and TypeScript implementations exhibit identical semantics
   for identical inputs (enforced by the shared conformance corpus).

## Terminology

- **precision** is the sanctioned term (not granularity, not resolution).
- **accuracy** refers to faithfulness of preservation, per D1.
- **wyndow** — the period of time represented by a Dayte: the half-open
  interval within which its moment lies. The sanctioned prose term (never
  "range").
- **Raynge** — the future two-Dayte period type; not part of milestone
  one.
- **floating** — no zone designator and no zone context; **zoned** — has a
  designator; **contextual** — floating text plus tzdb context.

## Open questions

- Whether `?`/`~` qualifiers should influence any predicate or remain
  purely a preserved property of the record in milestone one (current
  position: preserved property; wyndows unchanged).
- Whether the probability-distribution ideal ever becomes API (a weighted
  wyndow), or remains the model's explanatory north star.
