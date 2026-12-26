# __DOC__ Value Object Usage Guidelines

This directory contains the immutable, branded __DOC__ Value Object. Document-specific rules (length, mask, format types, check digit) live in `rules.ts`; every other file follows the same structure for all documents.

## 1. Creation
Always create __DOC__ Value Objects through the factory functions. Never build plain objects or use classes.
- `__DOC__.create(raw)`: normalizes and validates.
- `__DOC__.fromUnknown(value)`: deserializes strings, whole numbers or an existing Value Object; anything else becomes empty.
- `__DOC__.empty()`: empty, invalid state (e.g. default form values).

## 2. API
- `__doc__.value` / `__doc__.getValue()`: normalized value, no mask.
- `__doc__.type` / `__doc__.getType()`: one of `__DOC___TYPES` (`'invalid'` when invalid).
- `__doc__.valid` / `__doc__.isValid()`, `__doc__.isEmpty()`.
- `__doc__.getFormatted()` / `__doc__.toString()`: masked value, `''` when invalid.
- `__doc__.toJSON()`: raw value.
- `__doc__.equals(other)`: value equality. Always use it instead of `===`. Two empty Value Objects are equal, so check `isValid()` before looking for duplicates.
- `Valid__DOC__`: type of a valid __DOC__. Use it in signatures that must not receive an empty or invalid one; `if (__doc__.isValid())` narrows to it.

## 3. String utilities (no Value Object created)
`__DOC__.isValid(raw)`, `__DOC__.format(raw)`, `__DOC__.isFormatted(raw)`, `__DOC__.maskInput(raw)` (progressive mask for inputs), `__DOC__.normalize(raw)`.

`isValid(raw)` ignores symbols, so a valid `raw` may still carry other text. Store, query and display `getValue()`, `getFormatted()` or `normalize(raw)`, never `raw`. Do not log the document: it is personal data.

## 4. Zod
Only with the zod add-on, i.e. when this directory has `schemas.ts`.

`__doc__TransformSchema(message?, notRequired?)` from `./schemas` validates and transforms into the Value Object. With `notRequired: true`, blank input ('', spaces, an unfilled mask, null, undefined) becomes `__DOC__.empty()`; otherwise the output type is `Valid__DOC__`. Accepts strings and __DOC__ Value Objects; numbers and Value Objects of other documents are rejected.

## 5. Changing the rules
Edit only `rules.ts` to change the length, mask, accepted characters or check digit. `npx br-vo status` shows which files differ from the package.
