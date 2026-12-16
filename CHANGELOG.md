# Changelog

## 0.1.0

- First release: Value Objects for CPF, CNPJ (numeric and alphanumeric, with the official check digit), CNH, RENAVAM, PIS/PASEP, título de eleitor, CNS, CEP and vehicle plates (old and Mercosul).
- `defineDocument` to build new documents with the same API.
- `br-vo/zod`: `transformSchema(document, message?, notRequired?)`, compatible with zod 3.23+ and 4.
- shadcn-style CLI (`add`, `update`, `status`, `list`) with one module per document.
