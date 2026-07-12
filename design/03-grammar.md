# The Dayte grammar

The textual syntax accepted by the parsers. Everything below is **wall
time**: the grammar has no zone designators — no `Z`, no offsets, ever. A
string bearing an offset is a timestamp, and Dayte refuses timestamps by
design ([01-temporal-model.md](01-temporal-model.md)).

## Accepted forms

Dayte:

```text
YYYY
YYYY-MM
YYYY-MM-DD
YYYY-MM-DDTHH
YYYY-MM-DDTHH:MM
YYYY-MM-DDTHH:MM:SS
```

The three `T`-bearing forms construct a Dayte **with an attached Tyme**
(date part + wall time part).

Tyme (standalone, first-class):

```text
HH
HH:MM
HH:MM:SS
```

## Uncertainty qualifiers

Uncertainty is first-order in the model, so it is sayable from day one.
Any accepted value may carry **exactly one** final qualifier character,
applying to the **whole value** (EDTF level 1):

- `?` — uncertain: `2025?`, `2025-06?`, `14:30?`
- `~` — approximate: `2025~`, `2025-06-14~`
- `%` — uncertain **and** approximate: `2025%`

Qualified values have the same precision and wyndow as their unqualified
form — the qualifier marks the record as dubious/estimated without
redefining its bounds (EDTF defines no numeric widening, and Dayte
invents none). Qualifiers are part of the statement: they participate in
structural equality and round-trip through the value's text.
Per-component qualification (`2004-?06`) and `X` unspecified digits are
future EDTF work.

## Strictness

The grammar is fully strict; formatting variants are rejected wholesale:

- uppercase `T` only — lowercase rejects;
- no zone designators of any kind (`Z`, `+04:00`, zone names);
- no `24:00` end-of-day;
- no fractional seconds;
- years `0001`–`9999` only (no negative or expanded years);
- no space separator between date and time.

Rationale: strictness makes round-tripping trivially exact and keeps two
spellings of the same statement out of the wild. Leniency can always be
added later without breaking anything; the reverse is impossible.

## Deliverables carried by the grammar issue

The formal ABNF, a rejection list, and the shared test-vector corpus
(`spec/grammar-corpus.json` — valid vectors with expected precision and
components, invalid vectors with reasons) are the deliverables of the
grammar milestone issue, produced from this design. The corpus is
consumed directly by both implementations' test suites.

An **EDTF forward-compatibility appendix** is part of the same
deliverable: it must demonstrate that each remaining EDTF feature
(per-component qualification, `X` digits, seasons, intervals, sets) has
unambiguous syntactic room. On intervals specifically: text like
`2019/2023` is conceptually overloaded — it can state a Dayte's explicit
wyndow (one moment between fixed bounds) or a Raynge (a period). When
intervals enter the grammar, the API must require the caller to declare
which is being recorded; parsing alone must never choose
([01-temporal-model.md](01-temporal-model.md)).
