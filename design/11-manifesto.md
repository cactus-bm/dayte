# The Dayte Manifesto — design notes

Tracks issue [#12 — Write the Dayte Manifesto](https://github.com/cactus-bm/dayte/issues/12).
Status: **drafting** — voice decided 2026-07-12; the manifesto itself is a
separate deliverable (`MANIFESTO.md` at the repository root).

## Decisions

### D1 — First-person project voice

(Decided 2026-07-12.) The manifesto speaks as the project, in declarative
commitments:

> Dayte preserves exactly what is known. Dayte will never invent a
> midnight.

Formal semantics stay in the design documents; the manifesto links to them
rather than duplicating them.

### D2 — The anchor is the model's definition

The manifesto is built around the canonical sentence from
[01-temporal-model.md](01-temporal-model.md):

> A Dayte is a contextual record of *when* that acknowledges uncertainty,
> preserves accuracy and does not invent precision.

## Agreed outline

- The case against timestamp-centrism, with concrete failures: the
  birthday that shifts a day west of Greenwich; the "December 2025" report
  pinned to `2025-12-01T00:00:00Z`; the audit trail that can't say what
  the user typed.
- Why preserving known precision matters: fidelity, honest comparison,
  auditability.
- The commitments (preserve what is known; expose what it honestly
  implies; never fabricate precision, a zone, or a reading of ambiguity;
  explicit easy, implicit impossible).
- What Dayte is not: not an exact-instant library (it befriends Temporal),
  not a natural-language parser, not a scheduler.
- Standards lineage: EDTF / ISO 8601-2 standardised these ideas; Dayte
  brings them to working programmers.

## Open questions

- Length target 800–1500 words — confirm at review of the draft.
- Whether the manifesto page becomes the landing content of dayte.dev or a
  linked page.
