# Serialization

Tracks issue [#10 — Implement serialization](https://github.com/cactus-bm/dayte/issues/10).
Status: **drafting** — JSON strategy decided 2026-07-11.

## Decisions

### D1 — The value's text drives the JSON form

(Revised 2026-07-12 by the two-constructor decision.) Every Dayte carries
its **text** from construction: the exact string it was parsed from, or
the canonical string of the parts it was built from.

JSON serialization switches on whether the value carries anything beyond
its text:

- **text only** (no `tz`) → the value serializes to its text as a **plain
  JSON string**, byte-for-byte. Round-trip fidelity is automatic.
- **anything more** (today: `tz` present) → the value serializes to the
  **expanded JSON object** form of D4, which embeds the same text.

Deserialization accepts both forms: a JSON string goes through the
standard grammar parser; an object is validated against the expanded-form
schema.

### D2 — Values are frozen and immutable (reaffirmed as a serialization prerequisite)

The `parsed_from` rule only works if a value can never drift from its
original text — so Daytes are **frozen at construction**: no mutation API,
`Object.freeze`/frozen-dataclass enforcement, and all "modifications"
produce new values. (This was already a temporal-model invariant; the JSON
design makes it load-bearing.)

Consequences:

- `parse(s)` → JSON → parse round-trips exactly.
- Constructed values are always explicit about their structure — they never
  pretend to have a textual origin they lack.
- Any derived-value caching (lazy memoisation per
  [02-value-representation.md](02-value-representation.md)) must be
  invisible to serialization.

### D3 — The string form is lossless by construction

(Revised 2026-07-12.) The plain-string form is used **only** when the
text fully describes the value; the moment a value carries more (`tz`),
the object form is used and the text rides inside it. Nothing is ever
dropped by serialization.

### D4 — The expanded object is canonical-string-core, and the string is mandatory

(Decided 2026-07-12.) The expanded JSON object form is built around the
value's text:

```json
{
  "dayte": "2025-06~",
  "tz": "Atlantic/Bermuda"
}
```

- `"dayte"` holds the canonical string (for parsed values, `parsed_from`;
  for constructed component values, the canonical form of their
  components) and is **always present** — a canonical string only makes
  sense if provided, and for now it always must be. The remaining fields
  carry only what text cannot express (today: `tz`).
- Reading an object re-parses the string and attaches the extra fields;
  reading a bare JSON string is the plain-string form of D1.
- Consequence (for now): **explicit-wyndow values are not
  JSON-serializable** — they have no textual form in the current grammar.
  Resolving this (interval text? a bounds extension field?) is deliberately
  deferred; see open questions.

## Open questions

- Serializing explicit-wyndow values (intersection results): future
  interval text, a bounds extension of the object form, or permanently
  unserializable-by-design?
- Whether the object form needs an explicit schema version field, or the
  mandatory-string shape is stable enough to version by addition only.
- Canonical text form (`toCanonicalString()`) for constructed values:
  exact character-by-character spec per precision.
- Python `json.dumps` integration (encoder/`default=` guidance) and
  TypeScript `toJSON()` behaviour must implement the same switch.
