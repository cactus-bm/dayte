# Serialization

Tracks issue [#10 — Implement serialization](https://github.com/cactus-bm/dayte/issues/10).
Status: **drafting** — JSON strategy decided 2026-07-11.

## Decisions

### D1 — `parsed_from` drives the JSON form

Every Dayte carries an optional **`parsed_from`** field: the exact original
text it was parsed from. Programmatically constructed values have no
`parsed_from`.

JSON serialization switches on it:

- **`parsed_from` present** → the value serializes to that **plain JSON
  string**, byte-for-byte. Round-trip fidelity is automatic: what was
  parsed is what is emitted.
- **`parsed_from` absent** (`None`/`null`/`undefined`) → the value
  serializes to the **expanded JSON object** form, which itself includes an
  optional `parsed_from` slot (null in this case) alongside the stated
  components, precision, zone, and location.

Deserialization accepts both forms: a JSON string goes through the standard
grammar parser; an object is validated against the expanded-form schema.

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

## Open questions

- **Location versus the string form**: a parsed value that has been given a
  location carries information the plain string cannot express. Serialize
  as an object whenever location (or any non-textual field) is present,
  reserving the string form for values the string fully describes? This is
  the recommended resolution — to be confirmed.
- The expanded object's exact field names and shape (`{"dayte": ...}`
  envelope versus flat), and its schema/versioning story.
- Canonical text form (`toCanonicalString()`) for constructed values:
  exact character-by-character spec per precision.
- Python `json.dumps` integration (encoder/`default=` guidance) and
  TypeScript `toJSON()` behaviour must implement the same switch.
