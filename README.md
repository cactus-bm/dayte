# dayte

A day-friendly datetime library.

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

`dayte` inverts the default. The calendar day is the primary unit, and
day-level reasoning is the ergonomic path rather than something you carve
out of a timestamp. Instants and timezones still matter, but they are the
special case you opt into, not the ambient complexity you fight against.

## Standards-based

`dayte` is heavily based on EDTF (Extended Date/Time Format) and
ISO 8601-2, the 2019 extension to ISO 8601 that standardises EDTF. These
standards give first-class form to the kinds of dates real data actually
contains: reduced-precision dates such as a bare year or a year-month,
uncertain and approximate dates, seasons, sets of dates, and open-ended
intervals. Building on them means `dayte` can represent "sometime in 2021",
"circa March 1998", "spring 2030", or "from 2024 onwards" as values in
their own right, not as lossy approximations forced into a timestamp.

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
