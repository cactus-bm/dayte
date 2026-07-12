# Serialization

Serialization closes Dayte's central loop: what was recorded is what
comes back, byte for byte.

## The value's text drives the JSON form

Every value carries its **text** from construction: the exact string it
was parsed from, or the canonical string of the parts it was built from
([02-value-representation.md](02-value-representation.md)). JSON
serialization switches on whether the value carries anything beyond that
text:

- **text only** → the value serializes to its text as a **plain JSON
  string**, byte-for-byte. Round-trip fidelity is automatic.
- **anything more** (a `tz` context; `instant` precision) → the value
  serializes to the **expanded JSON object** form, which embeds the same
  text.

Deserialization accepts both forms: a JSON string goes through the
standard grammar parser; an object is validated against the expanded
form.

## The expanded object form

Canonical-string-core: the object is built around the value's text, which
is **always present** — a string form only makes sense when provided, and
it always is. The remaining fields carry only what text cannot express.

```json
{
  "dayte": "2025-06~",
  "tz": "Atlantic/Bermuda"
}
```

- The key is `"dayte"` for a Dayte, `"tyme"` for a standalone Tyme
  (`{"tyme": "14:30", "tz": "Atlantic/Bermuda"}`).
- `"tz"` — present when the value is located.
- `"precision": "instant"` — present exactly for instants, whose text
  alone would re-parse at second precision; the field records what the
  text cannot ([06-range-semantics.md](06-range-semantics.md)).
- **Versioning is by addition**: future needs add optional fields;
  readers ignore unknown fields; there is no version number.

## Frozen values make this safe

The text-driven rule only works because a value can never drift from its
text: values are frozen at construction, all "modifications" produce new
values with their own correct text, and derived-value caching is
invisible to serialization. Parts-constructed values serialize their
canonical text exactly as if they had been parsed from it.

## Requirements carried by the serialization issue

- The character-exact canonical-form table (per statable precision, for
  parts-constructed values' text) is a deliverable of the serialization
  milestone issue, produced from this design.
- Python (`json.dumps` encoder guidance) and TypeScript (`toJSON()`) must
  implement the same switch, verified vector-by-vector by the shared
  corpus: `parse(s)` → JSON → parse reproduces an equal value for every
  valid vector, in both directions and both languages.
- Serialization never emits components finer than the value's precision —
  the serializer cannot become a precision-inventing back door.
