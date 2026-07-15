# dayte (Python)

This is the Python implementation of `dayte`, a day-friendly library for
business dates. The calendar day is the fundamental unit — every
representation covers an inclusive wyndow of days, with no time of day,
timezone, or uncertainty. It borrows a small subset of EDTF syntax (calendar
dates, `X`, `/`), and a representation is kept exactly as written: `2025` and
`2025-XX-XX` are distinct representations whose `.wyndow` is equal. It is
pre-alpha and unreleased.
See the repository root README and <https://dayte.dev>.
