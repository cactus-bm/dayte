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

### D3 — The string form is lossless by invariant

Zone context (`tz`) is **mutually exclusive** with `parsed_from` (decided
2026-07-11): a value created from a string can never carry zone context,
and attaching context to a parsed value produces a constructed value
(dropping `parsed_from`). Therefore the D1 switch loses nothing: whenever
`parsed_from` is present, the string *is* the whole value; every value
carrying more than its text serializes as the object form.

## Open questions

- The expanded object's exact field names and shape (`{"dayte": ...}`
  envelope versus flat), and its schema/versioning story.
- Canonical text form (`toCanonicalString()`) for constructed values:
  exact character-by-character spec per precision.
- Python `json.dumps` integration (encoder/`default=` guidance) and
  TypeScript `toJSON()` behaviour must implement the same switch.
