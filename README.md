# br-vo

Immutable, branded **Value Objects for Brazilian documents**, with zero runtime dependencies, optional Zod integration and a shadcn-style CLI that copies the source into your project.

| Namespace | Document | Format types | Check digit |
|---|---|---|---|
| `CPF` | CPF | `numeric` | ✓ |
| `CNPJ` | CNPJ, including the **alphanumeric** format (IN RFB 2.229/2024) | `numeric`, `alphanumeric` | ✓ |
| `CNH` | CNH (registration number) | `numeric` | ✓ |
| `RENAVAM` | RENAVAM, including the old 9-digit ones | `numeric` | ✓ |
| `PIS` | PIS / PASEP / NIT / NIS | `numeric` | ✓ |
| `TITULO` | Título de eleitor | `numeric` | ✓ (includes the SP/MG rule) |
| `CNS` | Cartão Nacional de Saúde (SUS) | `definitive` (starts with 1, 2 or 7), `provisional` | ✓ (same rule as the ANS) |
| `CEP` | CEP | `numeric` | structural only |
| `PLACA` | Vehicle plate | `old`, `mercosul` | structural only |

RG is not included: each state issues its own and there is no national check-digit rule.

## Installation

Requires Node.js 18+.

| | **npm package** | **Copy the source (`npx`)** |
|---|---|---|
| Command | `npm install br-vo` | `npx br-vo add cpf cnpj` |
| Where the code lives | `node_modules` (ESM + CJS + types) | Your repo (`src/domain/documents/<doc>/`, plain TypeScript) |
| Updating | `npm update br-vo` | `npx br-vo update` |
| Customizing | No (wrap it) | Yes; the CLI never overwrites your edits without asking, unless you pass `--force` or `--yes` |

```ts
import { CPF, CNPJ } from 'br-vo'
import { cpfTransformSchema, transformSchema } from 'br-vo/zod' // needs zod 3.23+ or 4
```

`zod` is an optional peer dependency.

## Usage

Every document has the same API. Examples use `CPF`.

```ts
const cpf = CPF.create('529.982.247-25')

cpf.isValid()        // true
cpf.getValue()       // '52998224725'
cpf.getFormatted()   // '529.982.247-25'
cpf.getType()        // 'numeric' ('invalid' when invalid)
cpf.equals(CPF.create('52998224725')) // true
JSON.stringify(cpf)  // '"52998224725"'

CPF.fromUnknown(localStorage.getItem('cpf')) // strings, whole numbers or an existing VO; anything else is empty
CPF.empty()          // empty, invalid VO for default form values
CPF.is(value)        // type guard; a CNPJ is never a CPF

// String helpers (no VO created)
CPF.isValid('52998224725')   // true
CPF.format('52998224725')    // '529.982.247-25'
CPF.isFormatted('529.982.247-25') // true
CPF.maskInput('5299822')     // '529.982.2' (for onChange handlers)
CPF.normalize(' 529.982.247-25 ') // '52998224725'
```

```ts
CNPJ.create('12.ABC.345/01DE-35').getType() // 'alphanumeric'
PLACA.create('abc1234').getFormatted()       // 'ABC-1234'
PLACA.create('BRA2E19').getType()            // 'mercosul'
RENAVAM.create('566335816').getValue()       // '00566335816'
```

Old RENAVAMs (9 digits) and títulos printed without leading zeros are completed with zeros when that makes them valid. Other documents are not: `CPF.fromUnknown(1234567890)` is invalid, so keep documents as strings.

### Invalid and empty documents

`create()` never throws: invalid input gives a document with `isValid() === false`, so forms can keep what was typed. Where only a valid document makes sense, ask for the `Valid<DOC>` type, which TypeScript grants after `isValid()`:

```ts
import { CPF, type ValidCPF } from 'br-vo'

function issueInvoice(cpf: ValidCPF) { /* ... */ }

const cpf = CPF.create(input)
issueInvoice(cpf)                    // type error: may be invalid or empty
if (cpf.isValid()) issueInvoice(cpf) // ok
```

`equals()` compares values only, so two empty documents are equal. Check `isValid()` first when looking for duplicates, and store an empty document as `null`: it serializes to `''`, which collides in a unique column.

### Security

- `CPF.isValid(raw)` ignores symbols, so `raw` may still carry other text: `CPF.isValid("529.982.247-25'--")` is `true`. Store and query with `getValue()` or `normalize()`, never with the raw input. `format()` returns an incomplete input as it came.
- `ValidCPF` is checked by TypeScript only. Where data enters your system, use a schema, or `fromUnknown()` and `isValid()`.
- `JSON.stringify()` and `console.log()` show the whole number, which is personal data (LGPD). Mask it before logging.

Report a vulnerability as described in [SECURITY.md](SECURITY.md).

### Zod

```ts
const schema = z.object({
  cpf: cpfTransformSchema(),                    // required, message 'CPF inválido'
  cnpj: cnpjTransformSchema({ message: 'Confira o CNPJ' }),
  cns: cnsTransformSchema({ required: false }), // blank -> CNS.empty()
  doc: transformSchema(CPF),                    // generic form, works with any document
})

schema.parse(form).cpf.getFormatted()
```

A required schema outputs the `Valid<DOC>` type. Blank means `''`, `null`, `undefined`, spaces or an unfilled mask (`___.___.___-__`).

Schemas accept a string or an existing Value Object of the same document (e.g. `CPF.empty()` as a form default). Numbers are rejected, because they lose leading zeros.

With zod 3, `z.input` of the schemas in `br-vo/zod` is the document type instead of the raw input. Zod 4 and the code generated by the CLI are not affected.

### Your own document

The documents are built with `defineDocument`, which is exported:

```ts
import { defineDocument } from 'br-vo'

export const PROTOCOLO = defineDocument({
  kind: 'protocolo',
  message: 'Protocolo inválido',
  length: 10,
  mask: '####/######',
  validate: (value) => (/^\d{10}$/.test(value) ? 'numeric' : 'invalid'),
})
```

## CLI

`npx br-vo add` writes each document into your codebase as plain, readable TypeScript, with no generics and no shared runtime: one folder per document, one function per file.

```bash
npx br-vo add cpf cnpj zod   # documents you pick (+ the zod schema for each), in any letter case
npx br-vo add                # interactive picker
npx br-vo list               # available documents and add-ons
npx br-vo status --check     # exit 1 when your copy diverges or nothing is installed (CI)
npx br-vo update             # re-sync installed documents (asks before overwriting edits)
```

```
src/domain/documents/
  index.ts                 generated barrel
  cpf/
    rules.ts               the only CPF-specific file: length, mask, types, check digit
    types.ts               CPFValueObject and ValidCPF types, CPF_BRAND
    index.ts               CPF namespace
    schemas.ts             cpfTransformSchema (with the zod add-on)
    AGENTS.md              usage guide for AI agents (with the docs add-on)
    factory/               createCPF, emptyCPF, fromUnknown, isCPF, isValidCPF
      helpers/             createCPFObject, unwrap
    utils/                 format, isFormatted, maskInput, normalize, applyMask, completeZeros
```

The generated imports have no file extension. They work with bundlers (Vite, Next.js, ...) and CommonJS, but not with `moduleResolution: nodenext` in an ESM project (`"type": "module"`); use the npm package there.

`update` lists the files that differ from the package, because you edited them or because the package changed, and asks before overwriting them. `update --diff` shows the differences without writing. Outside a terminal (CI, pipes) it stops with exit code 1 instead, unless you pass `--yes`.

Every document folder has the same structure; only `rules.ts` changes. The npm package builds the same documents from the same `rules.ts` files with `defineDocument`, and a test checks that both behave the same for every input.

| Module | What it adds |
|---|---|
| `cpf`, `cnpj`, `cnh`, `renavam`, `pis`, `titulo`, `cns`, `cep`, `placa` | The document folder |
| `zod` | `schemas.ts` in every installed document (needs `zod`) |
| `docs` (optional) | `AGENTS.md` in every installed document |

`all` installs every document plus `zod`. Add-ons apply to documents added later too.

The generated `index.ts` uses your tsconfig `paths` alias when one covers the folder:

```ts
import { CPF, cpfTransformSchema } from '@/domain/documents'
```

Options: `--dir <path>` (default `src/domain/documents`), `--force`, `--yes`, `--dry-run`, `--diff`, `--check` (with `status`), `--quiet`, `--lang <en|pt>`. `--dir=<path>` and `--lang=<en|pt>` work too.

## License

MIT
