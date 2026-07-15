# Specification: The dayte date model

## Background

`dayte` is a new, pre-alpha open-source library — Python (→ PyPI) and
TypeScript (→ npm), with matching APIs — for working with **business dates**.
Its guiding idea is to be **day friendly**: the calendar day, not the instant
or timestamp, is the natural unit that most business logic works in (invoices,
deadlines, bookings, contract terms, reporting periods).

At the time of this issue the repository is a scaffold: the packages expose
only a version constant, and no API or model has been designed. This issue
defines dayte's **core model** — what a dayte representation *is*, what strings
denote one, and how it serialises — so that every later design and
implementation stage builds on a single, settled foundation.

## The model

dayte handles **business dates**. The fundamental unit is the **day**; there is
no unit finer than a day, and no notion of time of day, timezone, or instant
anywhere in the model. A business date stands on its own, not as a point on a
clock.

There are two concepts, and keeping them apart is the point:

- A **representation** is a date exactly as it was written — a year, a
  year-month, a full day, a masked date, or an interval. dayte keeps it as
  written.
- Every representation **covers a wyndow**: the contiguous, **inclusive** span
  of calendar days it denotes, from a definite first day to a definite last
  day. The wyndow is reached through the representation's `.wyndow`.

The less a representation pins down, the wider the wyndow it covers:

- `2025` covers the wyndow `2025-01-01 … 2025-12-31`.
- `2025-03` covers `2025-03-01 … 2025-03-31`.
- `2025-03-14` covers the single-day wyndow `2025-03-14 … 2025-03-14`.

dayte uses a small, fixed subset of EDTF (Extended Date/Time Format) syntax to
write representations, and nothing beyond it:

- **Unspecified digits — `X`** mask a digit; the representation covers the
  wyndow of every date that mask allows. `2025-XX-XX` and `2025-XX` both cover
  the 2025 wyndow; `2025-03-XX` covers the March 2025 wyndow; `202X` covers
  `2020-01-01 … 2029-12-31`.
- **Intervals — `/`** cover the wyndow running from the *start* of the left
  operand to the *end* of the right operand. `2024/2025` covers
  `2024-01-01 … 2025-12-31`; `2025-01-15/2025-02-10` covers that inclusive span
  of days.

Because a wyndow is contiguous, `X` may only mask the least-significant
(trailing) digits of a date. A mask that leaves a more-significant digit
unspecified while a finer one is fixed — `20X5`, or `2026-XX-01` (which would
pin the 1st of every month) — denotes a scattered, non-contiguous set of days,
and is not supported for now.

### Representations and wyndows are compared separately

A representation is kept exactly as written, so two representations that cover
the same days are still **different representations**. `2025`, `2025-XX-XX`, and
`2025-01-01/2025-12-31` all cover the wyndow `2025-01-01 … 2025-12-31`, but the
three representations are **not equal** to one another — each round-trips to its
own string (`2025-XX-XX` serialises back to `2025-XX-XX`, never to `2025`).

What they share is their wyndow. Asking each for its `.wyndow` yields the same
span, so `(2025).wyndow`, `(2025-XX-XX).wyndow`, and
`(2025-01-01/2025-12-31).wyndow` are all equal. Comparison is therefore always
explicit about which question is being asked: compare **representations** for
"written the same way", compare **`.wyndow`s** for "cover the same days".

## Requirements

### R1 — The day is the fundamental unit

- The model treats the calendar day as the atomic unit. There is no time of day,
  hour/minute/second, timezone, UTC offset, or instant anywhere in the model or
  the public API.
- A representation is never described or documented as a truncated or
  midnight-normalised datetime; there is nothing finer than a day underneath it.

### R2 — Every representation covers a contiguous, inclusive wyndow

- Every representation denotes a **wyndow**: a single, contiguous, inclusive
  span of days with a definite first day and a definite last day, reached
  through the representation's `.wyndow`.
- The less a representation pins down, the wider its wyndow: a bare year covers
  that whole year, a year-month that whole month, a full date a single day.

### R3 — Accepted syntax

- The accepted grammar is exactly:
  - calendar dates: a year (`YYYY`), a year-month (`YYYY-MM`), or a full day
    (`YYYY-MM-DD`);
  - masked dates using `X` on the least-significant (trailing) digits only,
    covering the single contiguous wyndow they span (as described above); a mask
    that would denote a non-contiguous set of days — an unspecified digit to the
    left of a specified one (`20X5`), or an unspecified coarser component with a
    specified finer one (`2026-XX-01`) — is not accepted for now;
  - intervals using `/` between two such operands, both present and bounded,
    covering the inclusive wyndow from the start of the first to the end of the
    second.
- Each accepted form is a single representation covering exactly one wyndow.

### R4 — A representation is kept as written

- A representation is kept exactly as written; parsing never rewrites it into
  another form (`2025-XX-XX` does not become `2025`).
- Every representation has a single **canonical string form**, and two
  representations are equal if and only if their canonical strings are equal.
- Different representations are distinct even when they cover the same wyndow:
  `2025`, `2025-XX-XX`, and `2025-01-01/2025-12-31` are three unequal
  representations.
- There is one canonical string per **representation**, not per wyndow: a wyndow
  can be named by many representations, so the many-to-one mapping is
  representation → wyndow, while representation ↔ canonical string stays
  one-to-one.

### R5 — Wyndow equality is by span

- A representation's `.wyndow` is its contiguous span of days (first day, last
  day).
- Two wyndows are equal if and only if they have the same first day and the same
  last day.
- Representations that cover the same days therefore have equal wyndows, even
  though the representations themselves are not equal:
  `(2025).wyndow == (2025-XX-XX).wyndow == (2025-01-01/2025-12-31).wyndow`.

### R6 — Representations are JSON strings and round-trip losslessly

- Every representation is representable in JSON **as a JSON string** (not an
  object or array), so it can sit directly in JSON data.
- Round-tripping is always correct and lossless, per representation:
  - `parse(serialize(r))` equals `r` for every representation `r`;
  - `serialize(parse(s))` equals `s` for every canonical string `s`.
- Because a representation is kept as written (R4), the round-trip of
  `2025-XX-XX` is `2025-XX-XX` — the round-trip never silently changes which
  representation you have.

### R7 — Matching semantics across both languages

- The Python and TypeScript implementations accept the same grammar, produce the
  same canonical strings, resolve `.wyndow` identically, and honour the same
  round-trip guarantee, so a representation serialized by one is parsed
  identically by the other.

## Out of scope

This issue defines the model only. The following are **not** part of dayte's
model, and are noted here to bound it:

- **Times of day, timezones, and instants** — dayte has none (R1).
- **Uncertain or approximate dates** — there is no notion of a date being
  doubtful, circa, or approximate; the EDTF `?`, `~`, and `%` qualifiers are
  not part of the accepted syntax.
- **Seasons** — not represented.
- **Sets of dates** — a representation covers one wyndow, never a collection of
  alternatives. `X` and `/` are the only EDTF constructs adopted (R3).
- **Open-ended wyndows** — every wyndow is bounded on both ends; there is no
  "from 2024 onwards" representation.

The following are simply deferred to later issues:

- Non-contiguous masked-digit forms (e.g. `20X5`, `2026-XX-01`), which would
  denote a scattered set of days rather than a single wyndow.
- The concrete API beyond the representation/wyndow distinction settled here
  (exact type names, constructors, method signatures, and arithmetic such as
  "add N business days").
- The internal storage of a representation and of a wyndow.
- Working-day / holiday calendars and weekday arithmetic.
- Publishing, release automation, and test/lint CI.

## Acceptance criteria

- The model is defined as two concepts: a **representation**, a date kept
  exactly as written, and the **wyndow** it covers — a single contiguous,
  inclusive span of days — with no time of day, timezone, uncertainty, season,
  or set anywhere.
- The accepted grammar is exactly calendar dates, `X` masked dates, and bounded
  `/` intervals, and each accepted form is one representation covering one
  wyndow.
- Masked dates that would denote a non-contiguous set of days — e.g. `20X5` or
  `2026-XX-01` — are rejected; a wyndow is always contiguous.
- `2025`, `2025-XX-XX`, and `2025-01-01/2025-12-31` are **distinct, unequal
  representations**, each round-tripping to its own string, yet their `.wyndow`s
  are all equal — the span `2025-01-01 … 2025-12-31`.
- Every representation has one canonical string, is representable as a JSON
  string, and satisfies `parse(serialize(r)) == r` and `serialize(parse(s)) == s`
  for canonical `s`.
