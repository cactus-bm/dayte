# Design note: Document the dayte date model

## Context (self-contained — the task-list agent sees only this file)

`dayte` is a new, pre-alpha open-source library — Python (→ PyPI) and
TypeScript (→ npm), with matching APIs — for working with **business dates**.
Its guiding idea is to be **day friendly**: the calendar day, not the instant
or timestamp, is the natural unit that most business logic works in (invoices,
deadlines, bookings, contract terms, reporting periods).

The repository is currently a scaffold: the packages expose only a version
constant. This issue does **not** write any library code. Its deliverable is
purely **documentation**: articulate dayte's core date model precisely and make
every narrative surface in the repository express it consistently, as though a
days-only model had been the design from day one. A separate, later issue will
implement the model in code.

Because this is the design note, the task-list agent that follows will see only
this file. Everything it needs — the full model, the surfaces to write, the
wording rules, and the constraints — is therefore restated below in full.

## The model to document

### Two concepts

dayte handles **business dates**. The fundamental unit is the **day**; there is
no unit finer than a day, and no notion of time of day, timezone, or instant
anywhere in the model. A business date stands on its own, not as a point on a
clock.

There are two concepts, and keeping them apart is the whole point:

- A **representation** is a date exactly as it was written — a year, a
  year-month, a full day, a masked date, or an interval. dayte keeps it as
  written.
- Every representation **covers a wyndow**: the contiguous, **inclusive** span
  of calendar days it denotes, from a definite first day to a definite last
  day. The wyndow is reached through the representation's `.wyndow`.

("wyndow" is a deliberate house spelling, styled like "dayte" itself; it is not
a typo and must be spelled that way everywhere.)

The less a representation pins down, the wider the wyndow it covers:

- `2025` covers the wyndow `2025-01-01 … 2025-12-31`.
- `2025-03` covers `2025-03-01 … 2025-03-31`.
- `2025-03-14` covers the single-day wyndow `2025-03-14 … 2025-03-14`.

### Accepted syntax — a subset of EDTF

dayte uses a small, fixed subset of EDTF (Extended Date/Time Format) syntax to
write representations, and nothing beyond it:

- **Calendar dates**: a year (`YYYY`), a year-month (`YYYY-MM`), or a full day
  (`YYYY-MM-DD`).
- **Masked dates — `X`** mask a digit; the representation covers the wyndow of
  every date that mask allows. `2025-XX-XX` and `2025-XX` both cover the 2025
  wyndow; `2025-03-XX` covers the March 2025 wyndow; `202X` covers
  `2020-01-01 … 2029-12-31`.
- **Intervals — `/`** cover the wyndow running from the *start* of the left
  operand to the *end* of the right operand. `2024/2025` covers
  `2024-01-01 … 2025-12-31`; `2025-01-15/2025-02-10` covers that inclusive span
  of days. Both operands must be present and bounded.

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
`(2025-01-01/2025-12-31).wyndow` are all equal. Comparison is always explicit
about which question is asked: compare **representations** for "written the same
way", compare **`.wyndow`s** for "cover the same days".

Two further guarantees follow, and the documentation must state them:

- Every representation has a single **canonical string form**, and two
  representations are equal if and only if their canonical strings are equal.
  There is one canonical string per **representation**, not per wyndow: a wyndow
  can be named by many representations, so the many-to-one mapping is
  representation → wyndow, while representation ↔ canonical string stays
  one-to-one.
- Every representation is representable in JSON **as a JSON string** (not an
  object or array) and round-trips losslessly: `parse(serialize(r))` equals `r`,
  and `serialize(parse(s))` equals `s` for canonical `s`. Because a
  representation is kept as written, the round-trip of `2025-XX-XX` is
  `2025-XX-XX` — it never silently changes which representation you have.

### What the model excludes (state as boundaries, not as removals)

- **Times of day, timezones, and instants** — dayte has none. A representation
  is never a truncated or midnight-normalised datetime.
- **Uncertain or approximate dates** — no notion of doubtful/circa/approximate;
  the EDTF `?`, `~`, and `%` qualifiers are not accepted.
- **Seasons** — not represented.
- **Sets of dates** — a representation covers one wyndow, never a collection of
  alternatives. `X` and `/` are the only EDTF constructs adopted.
- **Open-ended wyndows** — every wyndow is bounded on both ends; there is no
  "from 2024 onwards" representation.

## Proposed solution: the documentation deliverable

Make the model above the single story told by every narrative surface in the
repository. Five surfaces carry it; each has a distinct audience and length, but
none may contradict the model or each other.

### Surfaces and what each must convey

1. **`README.md` (repository root)** — the primary narrative. It must:
   - Keep the day-friendly framing (business logic thinks in days, not
     instants; timestamps make day-level work awkward).
   - State that a dayte date is not a truncated datetime — no time of day,
     timezone, or instant.
   - Introduce the two concepts: a **representation** (a date exactly as
     written) that **covers a wyndow** (the inclusive span of days it denotes,
     via `.wyndow`), with the `2025` / `2025-03` / `2025-03-14` examples.
   - Describe the accepted EDTF subset: calendar dates, masked digits (`X`,
     trailing-only, with the `20X5` / `2026-XX-01` rejection), and bounded
     intervals (`/`).
   - Explain strings and equality: a representation is kept as written, has one
     canonical string, is a JSON string, round-trips losslessly; `2025` and
     `2025-XX-XX` are distinct representations whose `.wyndow`s are equal.
   - State plainly that dayte is not a general EDTF or ISO 8601-2
     implementation and has no times/uncertainty/seasons/sets.
   - Retain the existing non-model sections (two languages / PyPI+npm, repo
     layout, the `zits/` development process, docs link, pre-release status,
     MIT licence).

2. **`docs/index.html` (the GitHub Pages landing page at dayte.dev)** — a short,
   welcoming page. It may use the plain word **"date"** rather than the formal
   term "representation" for approachability, but must still convey: day is the
   fundamental unit; no time of day or timezone; every date covers an inclusive
   **wyndow** of days (with the `2025` → `2025-01-01 … 2025-12-31` example); the
   EDTF subset (calendar dates, masked digits `X`, intervals `/`) with no
   uncertainty/seasons/sets; canonical string + lossless round-trip so a date
   drops straight into JSON. Update both the visible copy and the
   `<meta name="description">`. It is a static, self-contained HTML page (inline
   CSS, no build step); keep it so.

3. **`python/README.md`** — a brief pointer to the root README and dayte.dev. It
   must summarise the model in a sentence or two using the formal term
   "representation" and note the pre-alpha/unreleased status.

4. **`python/src/dayte/__init__.py`** — the module docstring. It must describe
   the model (representation covers a wyndow; day is fundamental; EDTF subset;
   representation kept as written; JSON string, lossless round-trip; `2025` and
   `2025-XX-XX` distinct but equal `.wyndow`) and keep the existing
   `__version__` and the "pre-alpha, currently exposes no functionality" note.

5. **`typescript/src/index.ts`** — the module doc comment. Same content as the
   Python docstring, adjusted for TypeScript idiom, keeping the existing
   `VERSION` export and the pre-alpha note.

The Python and TypeScript docstrings must say the same things (R7 of the model:
matching semantics across both languages), differing only in language idiom
(quoting style, `'X'` vs `"X"`).

### Terminology and voice conventions (binding on all surfaces)

- **"representation"** is the object (the written date). Use it consistently in
  the precise surfaces (root README, both docstrings, `python/README.md`). The
  landing page may use plain "date" instead.
- **"wyndow"** is the covered span, always spelled that way, always reached via
  `.wyndow`.
- **Do not** use "value" as the name of the object, and **do not** use
  "precision" to describe what a representation carries as its identity —
  `2025` and `2025-XX-XX` are equally precise (same span) but are different
  representations. If "precision" is used at all, it refers only to how wide a
  wyndow is.
- **Do not** call dayte a "datetime library"; it is a day-friendly library for
  business dates. **Do not** claim EDTF or ISO 8601-2 completeness; it adopts a
  named subset. **Do not** advertise times of day, uncertainty/approximation,
  seasons, sets, or open-ended intervals as features.
- Prefer the EDTF form name **"calendar dates"** over "reduced-precision dates".
- Use the canonical worked example consistently: `2025` covers
  `2025-01-01 … 2025-12-31`, and the trio `2025` / `2025-XX-XX` /
  `2025-01-01/2025-12-31` are three distinct representations sharing one wyndow.

### "Day one" framing (a deliberate decision)

Write every surface as though the days-only model had always been the design.
Do **not** narrate the history ("we dropped times", "removed uncertainty",
"simplified from EDTF"). State what dayte *is* and, where it helps set
expectations, what it is not — but never as a change log. Boundaries are phrased
positively ("dayte has no times of day"), not as removals.

The one exception is the repository's own historical record: the **closed**
`zits/` issue folders (for example the earlier `repo-scaffold` issue) are
committed artifacts of completed work and must be left untouched. Their older
prose (which described a broader EDTF/datetime scope) stays as the honest record
of what was decided when; only the *living* narrative surfaces listed above are
brought into line.

## Design decisions and rationale

- **Two concepts, not one.** A representation is deliberately more than its
  wyndow: it carries the exact written form. This is what lets `2025` and
  `2025-XX-XX` be distinct and both round-trip to their own string. A one-level
  "a value is just its span" model could not round-trip both, so the two-level
  split is load-bearing, not decoration.
- **"representation" over "value".** The object is the written date; "value" is
  both vaguer and collides with the general programming sense. "representation"
  names exactly what it is.
- **Identity is representation, not precision.** Precision is a property of the
  wyndow (its span). Two equally-precise representations (`2025`, `2025-XX-XX`)
  differ only in representation, so precision is the wrong axis for identity.
- **Canonical string is per representation, not per wyndow.** This resolves the
  apparent contradiction "one canonical string per value, yet `2025-XX-XX`
  covers the same days as `2025`": they are different representations, each with
  its own canonical string; they merely share a wyndow.
- **Contiguity constrains masking.** A wyndow is a single contiguous span, so
  `X` may mask only trailing digits. `20X5` (every year ending in 5) and
  `2026-XX-01` (the 1st of every month) are scattered sets, so they are excluded
  for now — a natural consequence of "one contiguous wyndow", not an arbitrary
  rule.
- **A deliberately small EDTF subset.** Only calendar dates, `X`, and `/` are
  adopted. Uncertainty (`?`/`~`/`%`), seasons, sets, and open-ended intervals
  are excluded because they do not fit business-date reasoning and would break
  the "one bounded, contiguous span with a lossless string" guarantees.
- **JSON string, lossless round-trip.** Modelling a date as a single canonical
  string that is its own JSON representation keeps values portable and makes the
  round-trip guarantee simple to state and to trust.
- **Landing page uses plain "date".** The precise term "representation" is
  correct but reads as jargon on a first-visit marketing page, so the landing
  page trades the formal term for approachability while the README and
  docstrings carry the precise vocabulary.

## Scope

### In scope (this issue)

- Documentation only: the five narrative surfaces above, made consistent with
  the model and with each other.
- The issue's own `zits/` artifacts (specification, this design note, the task
  list, and the `STATUS` file).

### Explicitly out of scope (this issue)

- **Any library code.** No parser, no `Representation`/`Wyndow` types, no
  `.wyndow` implementation, no serialisation code, no tests of behaviour. The
  packages continue to expose only their version constant.
- Choice of concrete API surface (exact type/class/function names, constructors,
  method signatures) and the internal storage of a representation or a wyndow.
- Working-day / holiday calendars, weekday arithmetic, and date arithmetic
  ("add N business days").
- Publishing, release automation, and test/lint CI.

### Hand-off to the future implementation issue

The implementation issue that follows must honour, without re-litigating, the
model documented here: the two-concept representation/wyndow split; the accepted
grammar (calendar dates, trailing-only `X` masks, bounded `/` intervals); the
rejection of non-contiguous masks, uncertainty qualifiers, seasons, sets,
open-ended intervals, and any time-of-day; one canonical string per
representation with representation equality by canonical string; wyndow equality
by (first day, last day); and a JSON-string, lossless round-trip with matching
Python/TypeScript semantics. It will additionally need to settle the concrete
API and internal storage that this issue leaves open, and to handle
calendar-arithmetic edge cases (leap-year February, month lengths) when
computing a wyndow's last day.

## Constraints and non-goals (binding on the task list)

- Do not add or modify any code file's behaviour; docstrings in
  `python/src/dayte/__init__.py` and `typescript/src/index.ts` are prose and may
  be edited, but the `__version__` / `VERSION` values and the "no functionality"
  notes must remain.
- Do not modify `LICENSE`, packaging metadata, the docs-deploy workflow, or any
  closed `zits/` issue folder.
- Keep `docs/index.html` a static, self-contained page (inline CSS, no scripts,
  no build step) that renders acceptably with CSS disabled.
- Every surface must use "wyndow" (never "window"), "representation" (never
  "value") in the precise surfaces, and must not reintroduce "datetime library",
  EDTF/ISO 8601-2 completeness claims, or times/uncertainty/seasons/sets as
  features.

## Verification

- No living surface (`README.md`, `docs/index.html`, `python/README.md`,
  `python/src/dayte/__init__.py`, `typescript/src/index.ts`) contains the word
  "window" (only "wyndow"), the object-sense "value", "precision" used for
  identity, "datetime library", or feature claims about times of day,
  uncertainty/approximation, seasons, or sets.
- Each surface states: day as fundamental unit; representation covers a wyndow;
  the `2025` example; the EDTF subset (calendar dates, `X`, `/`) with the
  trailing-mask rule; canonical string + JSON lossless round-trip; and (except
  the landing page, which may use "date") the term "representation".
- The Python and TypeScript docstrings convey the same content, differing only
  in language idiom.
- `python/src/dayte/__init__.py` still defines `__version__` and
  `typescript/src/index.ts` still exports `VERSION`, each with its pre-alpha
  "no functionality" note.
- The library still contains no functional code.
