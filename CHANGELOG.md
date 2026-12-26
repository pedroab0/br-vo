# Changelog

All notable changes to this project are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project adheres to [Semantic Versioning](https://semver.org/).

## [0.1.0] - 2026-12-26

First release. Requires Node.js 22+.

### Added
- Immutable, branded Value Objects for CPF, CNPJ (numeric and alphanumeric, with the official check digit), CNH, RENAVAM, PIS/PASEP, título de eleitor, CNS, CEP and vehicle plates (old and Mercosul).
- Factories and guards on every document: `create`, `fromUnknown`, `empty`, `is`, `isValid`. String utilities: `format`, `isFormatted`, `maskInput`, `normalize`.
- `ValidCPF`, `ValidCNPJ`, ... types: `isValid()` and `valid` narrow to them, so a function can require a valid document.
- `kind` on every document (`'cpf'`, `'cnpj'`, ...): one document never becomes another, not even through a copy. The package and the generated code recognize each other's documents.
- `defineDocument` to build new documents with the same API.
- Old 9-digit RENAVAMs and títulos printed without leading zeros are completed with zeros when that makes them valid.
- CNS validation and types follow the ANS: numbers starting with 7 are `definitive`, like those starting with 1 and 2.
- `br-vo/zod`: `transformSchema(document, { message?, requiredMessage?, required? })` and one schema per document (`cpfTransformSchema`, ...). Compatible with zod 3.23.8+ and 4 (`zod` is an optional peer dependency).
- npm package with ESM/CJS builds and types for both.
- shadcn-style CLI (`npx br-vo`): `add`, `update`, `status [--check]`, `list`. It generates one plain TypeScript folder per document, with optional `zod` and `docs` add-ons, in English or Portuguese. Document files that differ from the package are never overwritten without a confirmation, `--yes` or `--force`; the generated `index.ts` is always written again, unless you remove its first line. Also, links are never followed inside the destination folder.
- Each document's rules live in a single `rules.ts`, shared by the package and the generated code.

### Known limitations
- The generated code does not compile in ESM projects with `moduleResolution: nodenext`; use the npm package there.
- With zod 3, `z.input` of the schemas in `br-vo/zod` is the document type instead of the raw input.

[0.1.0]: https://github.com/pedroab0/br-vo/releases/tag/v0.1.0
