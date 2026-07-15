# Task list: Document the dayte date model

> This is a **documentation-only** issue. There is no application code to write
> and **no unit tests / TDD** apply. Each task edits one prose/markup surface so
> that it tells the dayte date model consistently. Verify each task by
> inspection and by the `grep`-style checks given in its subsection — not by a
> red/green test cycle. Do not add or modify any library code.

## Shared context (applies to every task)

`dayte` is a new, pre-alpha open-source library — Python (→ PyPI) and
TypeScript (→ npm), with matching APIs — for working with **business dates**.
It is "day friendly": the calendar day, not the instant or timestamp, is the
natural unit business logic works in. The repository is currently a scaffold
(the packages expose only a version constant). This issue writes **no code**; it
makes every living narrative surface express one shared model, as though a
days-only model had been the design from day one.

### The model every surface must tell

Two concepts, kept apart:

- A **representation** is a date exactly as written — a year, a year-month, a
  full day, a masked date, or an interval. dayte keeps it as written.
- Every representation **covers a wyndow**: the contiguous, **inclusive** span
  of calendar days it denotes, from a definite first day to a definite last day,
  reached through the representation's `.wyndow`.

("wyndow" is a deliberate house spelling, styled like "dayte"; spell it that way
everywhere — never "window".)

The less a representation pins down, the wider the wyndow:

- `2025` covers the wyndow `2025-01-01 … 2025-12-31`.
- `2025-03` covers `2025-03-01 … 2025-03-31`.
- `2025-03-14` covers the single-day wyndow `2025-03-14 … 2025-03-14`.

Accepted syntax — a small, fixed subset of EDTF (Extended Date/Time Format):

- **Calendar dates**: a year (`YYYY`), a year-month (`YYYY-MM`), or a full day
  (`YYYY-MM-DD`).
- **Masked dates — `X`** mask a digit; the representation covers the wyndow of
  every date that mask allows (`2025-XX-XX` and `2025-XX` → the 2025 wyndow;
  `2025-03-XX` → March 2025; `202X` → `2020-01-01 … 2029-12-31`). Because a
  wyndow is contiguous, `X` may mask only the least-significant (trailing)
  digits; `20X5` or `2026-XX-01` denote scattered, non-contiguous sets of days
  and are not supported for now.
- **Intervals — `/`** cover the wyndow from the start of the left operand to the
  end of the right operand (`2024/2025` → `2024-01-01 … 2025-12-31`). Both
  operands present and bounded.

Comparison is two-level:

- A representation is kept exactly as written, has a single **canonical string
  form**, and two representations are equal iff their canonical strings are
  equal. `2025`, `2025-XX-XX`, and `2025-01-01/2025-12-31` are three **distinct,
  unequal representations** even though they cover the same wyndow. There is one
  canonical string per representation, not per wyndow.
- A representation's **`.wyndow`** is its span (first day, last day); two wyndows
  are equal iff same first and last day. So `(2025).wyndow`,
  `(2025-XX-XX).wyndow`, and `(2025-01-01/2025-12-31).wyndow` are all equal.

Every representation is representable in JSON **as a JSON string** and
round-trips losslessly: `parse(serialize(r)) == r`, and `serialize(parse(s)) == s`
for canonical `s`; `2025-XX-XX` round-trips to `2025-XX-XX`, never `2025`.

The model **excludes** (state as boundaries, phrased positively — never as
removals): times of day, timezones, instants; uncertain/approximate dates (EDTF
`?`, `~`, `%`); seasons; sets of dates; and open-ended (unbounded) wyndows.

### Terminology and voice conventions (binding)

- Use **"representation"** for the object in the precise surfaces (root
  `README.md`, both module docstrings, `python/README.md`). The landing page
  (`docs/index.html`) may use plain **"date"** for approachability.
- Always **"wyndow"** (never "window"), always reached via `.wyndow`.
- **Never** use "value" as the object's name; **never** use "precision" for what
  a representation carries as identity (`2025` and `2025-XX-XX` are equally
  precise — same span — but different representations; "precision", if used at
  all, means only how wide a wyndow is).
- **Never** call dayte a "datetime library" (it is a day-friendly library for
  business dates); **never** claim EDTF or ISO 8601-2 completeness (it adopts a
  named subset); **never** advertise times, uncertainty/approximation, seasons,
  sets, or open-ended intervals as features. Prefer the form name **"calendar
  dates"** over "reduced-precision dates".
- Use the canonical worked example consistently: `2025` covers
  `2025-01-01 … 2025-12-31`, and the trio `2025` / `2025-XX-XX` /
  `2025-01-01/2025-12-31` are three distinct representations sharing one wyndow.

### "Day one" framing

Write as though days-only was always the design. Do **not** narrate history
("we dropped times", "removed uncertainty", "simplified from EDTF"). State what
dayte *is*, and where useful what it is not — never as a change log.

### Global constraints (binding on every task)

- Add or change **no** library behaviour. Module docstrings are prose and may be
  edited, but keep `__version__` (Python) / `VERSION` (TypeScript) and the
  "pre-alpha / no functionality" note in each.
- Do **not** modify `LICENSE`, packaging metadata, the docs-deploy workflow, or
  any **closed** `zits/` issue folder (older folders are historical record).
- Keep `docs/index.html` a static, self-contained page (inline CSS, no scripts,
  no build step) that renders acceptably with CSS disabled.

### Canonical module-docstring content (for Tasks 4 and 5 — keep them matching)

Both module docstrings must convey the same content, differing only in language
idiom (Python `"""…"""` with `'X'`; TypeScript `/** … */` with `"X"`). Render
this content in each:

```text
<lib> — a day-friendly library for business dates.

dayte treats the calendar day as the fundamental unit. A business date is not a
truncated timestamp: there is no time of day, timezone, or instant anywhere in
the model. A representation is a date exactly as written; every representation
covers a wyndow — the contiguous, inclusive span of days it denotes — so a bare
year (2025) covers 2025-01-01 to 2025-12-31.

It borrows a small subset of EDTF (Extended Date/Time Format) syntax: calendar
dates (a year, a year-month, a full day), masked dates using X, and bounded
intervals (/). It does not model uncertainty/approximation, seasons, or sets. A
representation is kept exactly as written, has a single canonical string form,
is representable as a JSON string, and round-trips losslessly; representations
that cover the same days (e.g. 2025 and 2025-XX-XX) are distinct but their
.wyndow is equal.

<existing pre-alpha note + version constant retained>
```

## Tasks

### Task 1: README.md — model narrative

**File to modify:** `README.md` (repository root).

**Required content.** Ensure the README tells the full model, in this shape:

- Keep the day-friendly framing (business logic thinks in days, not instants;
  timestamps make day-level work awkward).
- State that a dayte date is not a truncated datetime — no time of day,
  timezone, or instant.
- A section introducing the two concepts: a **representation** (a date exactly
  as written) that **covers a wyndow** (the inclusive span of days it denotes,
  via `.wyndow`), with the `2025` / `2025-03` / `2025-03-14` examples.
- A section on the accepted **subset of EDTF**: calendar dates; masked digits
  (`X`, trailing-only, with the `20X5` / `2026-XX-01` rejection); bounded
  intervals (`/`). State plainly that dayte is not a general EDTF or ISO 8601-2
  implementation and has no times/uncertainty/seasons/sets.
- A section on **strings and equality**: a representation is kept as written,
  has one canonical string, is a JSON string, round-trips losslessly; `2025` and
  `2025-XX-XX` are distinct representations whose `.wyndow`s are equal.
- Retain the existing non-model sections: two languages / PyPI + npm, repo
  layout, the `zits/` development process, docs link (`https://dayte.dev`),
  pre-release status, and MIT licence.

Follow the terminology, voice, and "day one" conventions in the shared context.

**Verification (run from repo root):**

```bash
# No forbidden terms in the README:
! grep -niE '\bwindow\b|datetime library|reduced-precision|ISO 8601-2 implementation' README.md
# Model vocabulary present:
grep -q 'representation' README.md
grep -q 'wyndow' README.md
grep -q '\.wyndow' README.md
grep -q '2025-01-01' README.md
grep -q '2025-XX-XX' README.md
```

### Task 2: docs/index.html — landing page

**File to modify:** `docs/index.html` (the GitHub Pages landing page for
dayte.dev).

**Required content.** A short, welcoming page. It **may** use the plain word
**"date"** instead of the formal "representation", but must still convey:

- The day is the fundamental unit; no time of day, no timezone.
- Every date covers an inclusive **wyndow** of days, with the example that a bare
  year like `2025` covers the wyndow from `2025-01-01` to `2025-12-31`.
- The EDTF subset — calendar dates, masked digits (`X`), intervals (`/`) — with
  no uncertainty, seasons, or sets.
- Every date has a canonical string form and round-trips losslessly, so it drops
  straight into JSON.

Update **both** the visible body copy and the `<meta name="description">`. Keep
the page static and self-contained (inline CSS, no scripts, no build step).

**Verification (run from repo root):**

```bash
! grep -niE '\bwindow\b|datetime library|reduced-precision' docs/index.html
grep -q 'wyndow' docs/index.html
grep -q '2025-01-01' docs/index.html
# Description meta updated (no stale EDTF/ISO wording):
! grep -q 'based on EDTF and ISO 8601-2' docs/index.html
```

### Task 3: python/README.md — package pointer

**File to modify:** `python/README.md`.

**Required content.** A brief pointer to the root README and
`https://dayte.dev`. In one or two sentences, using the formal term
**"representation"**, summarise the model: the calendar day is the fundamental
unit; every representation covers an inclusive wyndow of days (no time of day,
timezone, or uncertainty); dayte borrows a small subset of EDTF syntax (calendar
dates, `X`, `/`); a representation is kept exactly as written, so `2025` and
`2025-XX-XX` are distinct representations whose `.wyndow` is equal. Note the
pre-alpha / unreleased status.

**Verification (run from repo root):**

```bash
! grep -niE '\bwindow\b|datetime library|based on EDTF and ISO 8601-2' python/README.md
grep -q 'representation' python/README.md
grep -q 'wyndow' python/README.md
```

### Task 4: python/src/dayte/__init__.py — module docstring

**File to modify:** `python/src/dayte/__init__.py`.

**Required content.** Rewrite the module docstring to render the *Canonical
module-docstring content* from the shared context (Python idiom: triple-quoted
docstring, `'X'`). Keep the existing `__version__` assignment and the "pre-alpha
/ currently exposes no functionality" note. Change **no** code — only the
docstring prose.

**Verification (run from repo root):**

```bash
! grep -niE '\bwindow\b|datetime library|reduced-precision' python/src/dayte/__init__.py
grep -q 'representation' python/src/dayte/__init__.py
grep -q 'wyndow' python/src/dayte/__init__.py
grep -q '__version__' python/src/dayte/__init__.py
python3 -c "import ast,sys; ast.parse(open('python/src/dayte/__init__.py').read())"
```

### Task 5: typescript/src/index.ts — module doc comment

**File to modify:** `typescript/src/index.ts`.

**Required content.** Rewrite the leading doc comment to render the *Canonical
module-docstring content* from the shared context (TypeScript idiom: `/** … */`
block comment, `"X"`). Keep the existing `export const VERSION = …` and the
"pre-alpha / unreleased / exposes only a version constant" note. Change **no**
code — only the comment prose. Must convey the **same** content as Task 4's
Python docstring.

**Verification (run from repo root):**

```bash
! grep -niE '\bwindow\b|datetime library|reduced-precision' typescript/src/index.ts
grep -q 'representation' typescript/src/index.ts
grep -q 'wyndow' typescript/src/index.ts
grep -q 'export const VERSION' typescript/src/index.ts
```

## Parallelism

- Every task edits a **distinct file** with no overlap, so all five run in a
  single **parallel batch**.
- Tasks 4 and 5 must end up with **matching** content (Python and TypeScript
  docstrings tell the same model); the preamble's *Canonical module-docstring
  content* is the single source both render, so they can still run in parallel
  without coordination.
- **No TDD / unit tests.** This is a documentation issue: each task is verified
  by inspection and its `grep`-style checks, not a red/green cycle. The
  conductor should treat "witness the verification checks pass" as the
  completion condition in place of the usual test gate.
- After the batch, run the repository's configured formatters/linters
  (e.g. `pre-commit run --files <changed files>`) over the changed files and fix
  anything flagged, so the PR's lint check stays green.

## Note for the conductor

The living narrative surfaces already exist on this branch and were authored to
match this model. In a clean run each task will therefore find its surface
already largely conforming; the task is to confirm conformance against the
shared context and its verification checks, adjusting only where a surface
deviates. Do not rewrite conforming prose for its own sake, and do not touch any
closed `zits/` folder.
