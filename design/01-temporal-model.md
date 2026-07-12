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
- **of when** — the meaning of the record is temporal: every Dayte denotes
  a half-open interval of possible instants
  ([06-range-semantics.md](06-range-semantics.md)), and all reasoning
  (comparison, overlap, containment) derives from that meaning.
- **acknowledges uncertainty** — not knowing is a first-class state, never
  an error to paper over. A month is honestly a month-wide interval; where
  knowledge is genuinely ambiguous (a multi-zone country as context, a DST
  overlap), the denoted interval **widens** to cover every reading, and
  definite predicates answer only what is true in all of them. Dayte says
  less rather than guessing more — and the reserved EDTF qualifiers
  (`?`/`~`) will make stated uncertainty explicit in the record itself.
- **preserves accuracy** — what is known is kept exactly: the text, the
  stated components, the stated zone, the attached context.
- **does not invent precision** — what is *not* known is never fabricated:
  no fabricated midnights or first-of-months, no assumed timezone, no
  silent precision upgrades.

Note the deliberate distinction: **accuracy** is faithfulness to what was
stated; **precision** is how fine the statement is. Dayte maximises the
former and refuses to inflate the latter.

## What a Dayte preserves

- The original textual representation, byte-for-byte (`parsed_from`), when
  the value was parsed.
- The stated precision: `year | month | day | hour | minute | second`.
- The stated components — populated only down to the stated precision.
- The zone designator, only if one was stated in the text.
- Caller-supplied zone context (tzdb), on constructed values only.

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
3. Every value denotes a half-open interval `[start, end)` with
   `start < end`; bounds are pure functions of the value.
4. All comparison behaviour derives from the denoted intervals plus stated
   precision — never from invented data.
5. `parsed_from` and zone context are mutually exclusive on any single
   value.
6. Structural equality: same stated components + precision + zone state +
   zone context ⇔ equal; hashing agrees.
7. The Python and TypeScript implementations exhibit identical semantics
   for identical inputs (enforced by the shared conformance corpus).

## Terminology

- **precision** is the sanctioned term (not granularity, not resolution).
- **accuracy** refers to faithfulness of preservation, per D1.
- **floating** — no zone designator and no zone context; **zoned** — has a
  designator; **contextual** — floating text plus tzdb context.

## Open questions

- Whether "Dayte" (the type) needs a distinct name for the *denoted
  interval* in prose ("range" is the working term).
- How EDTF uncertainty/approximation will qualify the definition's
  "record" (reserved, not designed yet).
