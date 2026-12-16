# Brazilian document Value Objects (br-vo)

Immutable, branded Value Objects for Brazilian documents: `CPF`, `CNPJ` (numeric and alphanumeric), `CNH`, `RENAVAM`, `PIS` (PIS/PASEP/NIT/NIS), `TITULO` (título de eleitor), `CNS` (Cartão SUS), `CEP` and `PLACA` (old and Mercosul).

Every document namespace has the same API. Examples use `CPF`; replace it with any other.

## 1. Creation
Always create VOs through the namespace. Never build plain objects or use classes.
- `CPF.create(raw)`: normalizes (strips mask, uppercases) and validates.
- `CPF.fromUnknown(value)`: for data from storage/APIs; returns the same VO if it already is one.
- `CPF.empty()`: empty, invalid VO for default form values.

## 2. Value Object
- `vo.value` / `vo.getValue()`: normalized value, no mask.
- `vo.type` / `vo.getType()`: format type, or `'invalid'`. Most documents use `'numeric'`; `CNPJ` has `'numeric' | 'alphanumeric'`, `CNS` has `'definitive' | 'provisional'`, `PLACA` has `'old' | 'mercosul'`.
- `vo.valid` / `vo.isValid()`, `vo.isEmpty()`.
- `vo.getFormatted()` / `vo.toString()`: masked value, `''` when invalid.
- `vo.toJSON()`: raw value.
- `vo.equals(other)`: value equality. Never compare VOs with `===`.
- `CPF.is(value)`: type guard; a CNPJ VO is never a CPF.

## 3. String helpers (no VO created)
`CPF.isValid(raw)`, `CPF.format(raw)`, `CPF.isFormatted(raw)`, `CPF.maskInput(raw)` (progressive mask for inputs), `CPF.normalize(raw)`.

## 4. Zod
`transformSchema(CPF, message?, notRequired?)` from `./zod` validates and transforms into the VO. With `notRequired: true`, `''`, `null` and `undefined` become `CPF.empty()`.

## 5. Limits
- `CEP` and `PLACA` have no check digit: validation is structural only.
- `RENAVAM` with 9 digits (old) must be left-padded with `00`.
- RG is not included: there is no national check digit rule.
