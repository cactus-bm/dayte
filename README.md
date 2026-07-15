# dayte

A day-friendly library for business dates.

## Why dayte

Most business logic thinks in calendar days, not instants. Invoices are due
on a date, contracts start on a date, reports cover a month, and holidays
fall on a day of the year. Yet the datetime libraries we reach for are built
around timestamps: precise instants on a global timeline, wrapped in
timezones, offsets, and daylight-saving rules.

That mismatch has a real cost. Questions that are simple to say — "the 3rd
of next month", "how many working days until the deadline", "the same day
next year" — become exercises in timezone hygiene, midnight normalisation,
and off-by-one defensiveness. The awkwardness is not the developer's fault;
it comes from modelling day-level problems with instant-level tools.

`dayte` inverts the default. The calendar day is the fundamental unit, and
day-level reasoning is the ergonomic path rather than something you carve
out of a timestamp. A `dayte` date is not a truncated datetime: there is no
time of day, no timezone, and no instant anywhere in the model — nothing
finer than a day to normalise, discard, or defend against.

## Representations and wyndows

A `dayte` **representation** is a date exactly as you wrote it — a year, a
month, a day, a masked date, or an interval. Every representation **covers a
wyndow**: the contiguous, inclusive span of calendar days it denotes, from a
definite first day to a definite last day, reached through `.wyndow`. The less
a representation pins down, the wider its wyndow — a bare year covers the whole
year, a year-month the whole month:

- `2025` covers the wyndow `2025-01-01 … 2025-12-31`.
- `2025-03` covers `2025-03-01 … 2025-03-31`.
- `2025-03-14` covers the single-day wyndow `2025-03-14 … 2025-03-14`.

## A subset of EDTF

`dayte` borrows a small, deliberately chosen subset of EDTF (Extended
Date/Time Format) syntax — calendar dates, masked digits, and intervals — and
nothing else:

- **Unspecified digits (`X`)** mask a digit; the representation covers the
  wyndow of every date that mask allows: `2025-XX-XX` covers the 2025 wyndow,
  `2025-03-XX` the March 2025 wyndow, and `202X` the decade
  `2020-01-01 … 2029-12-31`. `X` masks trailing (least-significant) digits only,
  so the wyndow stays contiguous; `20X5` or `2026-XX-01`, which would pick
  scattered days, aren't supported for now.
- **Intervals (`/`)** run from the start of the left operand to the end of the
  right: `2024/2025` covers `2024-01-01 … 2025-12-31`.

So `2025`, `2025-XX-XX`, and `2025-01-01/2025-12-31` are three different
representations that happen to cover the same wyndow (see below).

That subset is the whole of it. `dayte` is not a general EDTF or ISO 8601-2
implementation: it has no times of day, no uncertain or approximate dates, no
seasons, and no sets. Every representation covers one definite, bounded wyndow
of days.

## Strings and equality

A representation is kept exactly as you wrote it, so it has a single canonical
string form, sits directly in JSON as a string, and round-trips losslessly:
`2025-XX-XX` parses and serialises back to `2025-XX-XX`, never collapsing to
`2025`. That is exactly why `2025` and `2025-XX-XX` are **not** equal
representations — each stays faithful to its own spelling. When the question is
instead whether two representations cover the same days, compare their wyndows:
`(2025).wyndow` equals `(2025-XX-XX).wyndow`.

## Two languages, one API

`dayte` is developed as two parallel implementations with matching APIs:
one in Python and one in TypeScript. The Python implementation will be
published to PyPI and the TypeScript implementation to npm, both under the
name `dayte`. Neither is published yet.

## Repository layout

```text
dayte/
├── python/      # Python implementation → PyPI
├── typescript/  # TypeScript implementation → npm
├── docs/        # source of the documentation site
└── zits/        # issue pipeline artifacts — see Development process
```

## Development process

The `zits/` folder holds the artifacts of the process used for the
development of all software at Cactus. Every change is developed as an
issue in `zits/{timestamp}-{slug}`, which moves through staged, committed
artifacts: `SPECIFICATION.md` (the problem and requirements),
`DESIGN_NOTE.md` (the proposed solution and its decisions), `TASK_LIST.md`
(self-contained, parallelisable implementation tasks), and a `STATUS` file
tracking implementation, testing, code review, and closure.

The philosophy, briefly:

- Each stage is produced from only the previous stage's artifact, so every
  document must stand alone — decisions live in committed documents, not in
  chat history, and the repository carries its own reasoning.
- Implementation is test-driven, split into tasks that can be executed in
  parallel.
- Every issue is reviewed before it closes — by a human or a conducting
  agent.

Pull requests that do not contain a matching `zits/` folder in the house
style are likely to be rejected.

## Documentation

Documentation lives at [https://dayte.dev](https://dayte.dev).

## Status

`dayte` is pre-alpha. No functionality exists yet, nothing is published to
PyPI or npm, and the API has not been designed. There is nothing to install
or use at this stage.

## License

MIT — see [LICENSE](LICENSE).
