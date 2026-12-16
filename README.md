# br-vo

Immutable, branded **Value Objects for Brazilian documents**, with zero runtime dependencies, optional Zod integration and a shadcn-style CLI that copies the source into your project.

| Namespace | Document | Format types | Check digit |
|---|---|---|---|
| `CPF` | CPF | `numeric` | ✓ |
| `CNPJ` | CNPJ, including the **alphanumeric** format (IN RFB 2.229/2024) | `numeric`, `alphanumeric` | ✓ |
| `CNH` | CNH (registration number) | `numeric` | ✓ |
| `RENAVAM` | RENAVAM | `numeric` | ✓ |
| `PIS` | PIS / PASEP / NIT / NIS | `numeric` | ✓ |
| `TITULO` | Título de eleitor | `numeric` | ✓ (includes the SP/MG rule) |
| `CNS` | Cartão Nacional de Saúde (SUS) | `definitive`, `provisional` | ✓ (DATASUS rules) |
| `CEP` | CEP | `numeric` | structural only |
| `PLACA` | Vehicle plate | `old`, `mercosul` | structural only |

RG is not included: each state issues its own and there is no national check-digit rule.

## Installation

Requires Node.js 18+.

| | **npm package** | **Copy the source (`npx`)** |
|---|---|---|
| Command | `npm install br-vo` | `npx br-vo add cpf cnpj` |
| Where the code lives | `node_modules` (ESM + CJS + types) | Your repo (`src/domain/documents`, TypeScript) |
| Updating | `npm update br-vo` | `npx br-vo update` |
| Customizing | No (wrap it) | Yes; the CLI never overwrites your edits without `--force` |

```ts
import { CPF, CNPJ } from 'br-vo'
import { transformSchema } from 'br-vo/zod' // needs zod 3.23+ or 4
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

CPF.fromUnknown(localStorage.getItem('cpf')) // strings, numbers, null or an existing VO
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
```

### Zod

```ts
const schema = z.object({
  cpf: transformSchema(CPF),                   // required, message 'CPF inválido'
  cnpj: transformSchema(CNPJ, 'Confira o CNPJ'),
  cns: transformSchema(CNS, undefined, true),  // '', null, undefined -> CNS.empty()
})

schema.parse(form).cpf.getFormatted()
```

### Your own document

The documents are built with `defineDocument`, which is exported:

```ts
import { defineDocument } from 'br-vo'

export const PROTOCOLO = defineDocument({
  kind: 'protocolo',
  message: 'Protocolo inválido',
  length: 10,
  mask: '####/######',
  validate: (value) => (/^\d{10}$/.test(value) ? 'numeric' : null),
})
```

## CLI

```bash
npx br-vo add cpf cnpj zod   # copies core + the documents you pick + the zod schema
npx br-vo add                # interactive picker
npx br-vo list               # available modules
npx br-vo status --check     # exit 1 when your copy diverges from the package (CI)
npx br-vo update             # re-sync installed modules (asks before overwriting edits)
```

Modules: `core` (required by every document, added automatically), `cpf`, `cnpj`, `cnh`, `renavam`, `pis`, `titulo`, `cns`, `cep`, `placa`, `zod`, and `docs` (optional `AGENTS.md` for AI agents). `all` installs everything except `docs`.

An `index.ts` is generated for the modules you installed, using your tsconfig `paths` alias when one covers the folder:

```ts
import { CPF } from '@/domain/documents'
```

Options: `--dir <path>`, `--force`, `--yes`, `--dry-run`, `--diff`, `--quiet`, `--lang <en|pt>`.

## License

MIT
