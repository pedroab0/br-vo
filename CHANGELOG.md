# Changelog

## 0.1.0

- First release: Value Objects for CPF, CNPJ (numeric and alphanumeric, with the official check digit), CNH, RENAVAM, PIS/PASEP, título de eleitor, CNS, CEP and vehicle plates (old and Mercosul).
- `defineDocument` to build new documents with the same API.
- `br-vo/zod`: `transformSchema(document, message?, notRequired?)` and one schema per document (`cpfTransformSchema`, ...), compatible with zod 3.23+ and 4.
- shadcn-style CLI (`add`, `update`, `status`, `list`) that generates one plain TypeScript folder per document (cnpj-vo layout), with `zod` and `docs` add-ons.
- Each document's rules live in a single `rules.ts`, shared by the package and the generated code.
