# The Dayte Manifesto — design

The manifesto is the project's flag: the piece a newcomer reads in five
minutes and comes away knowing what Dayte believes, what it will never
do, and why that matters to their codebase. The manifesto itself is a
separate deliverable; this document fixes its design.

## Voice and anchor

The manifesto speaks **as the project, in first person**, in declarative
commitments:

> Dayte preserves exactly what is known. Dayte will never invent a
> midnight.

It is built around the canonical definition
([01-temporal-model.md](01-temporal-model.md)):

> A Dayte is a contextual record of *when* that acknowledges uncertainty,
> preserves accuracy and does not invent precision.

Formal semantics stay in the design documents; the manifesto links to
them rather than duplicating them.

## Placement and length

**The manifesto is the landing page**: dayte.dev serves the manifesto
itself as its main content — the argument *is* the pitch. The same text
lives at the repository root as `MANIFESTO.md`, prominently linked from
the README. Target length 800–1500 words: long enough to argue, short
enough to read.

## Outline

- The case against timestamp-centrism, with concrete failures: the
  birthday that shifts a day west of Greenwich; the "December 2025"
  report pinned to `2025-12-01T00:00:00Z`; the audit trail that can't
  say what the user typed.
- **The day is the fundamental unit** of business time — and of the
  political layer above it (public holidays, business days), which is
  why interpretation is somebody else's library
  ([10-interpretation-boundary.md](10-interpretation-boundary.md)).
- Why preserving known precision matters: fidelity, honest comparison,
  auditability.
- The commitments: preserve what is known; expose what it honestly
  implies (the wyndow); never fabricate precision or a timezone; record
  wall time and refuse timestamps — and make misuse hard, not merely
  discouraged; explicit easy, implicit impossible.
- What Dayte is not: not a timestamp library (it tells you so), not an
  interpretation engine, not a natural-language parser, not a scheduler.
- Standards lineage: EDTF / ISO 8601-2 standardised reduced precision and
  uncertainty; the wall-time/timeline split is the hard-won lesson of
  java.time and Temporal; Dayte brings both to working programmers.
