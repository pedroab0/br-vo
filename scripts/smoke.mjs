// Installs the packed tarball in an empty project and uses it as a user would. Run after `npm run build`.
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild' // comes with tsup

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..') // import.meta.dirname needs Node 20
const cwd = mkdtempSync(path.join(tmpdir(), 'br-vo-smoke-'))
const run = (cmd, dir = cwd) => execSync(cmd, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })

try {
  const [{ filename }] = JSON.parse(run(`npm pack --json --ignore-scripts --dry-run=false --pack-destination "${cwd}"`, root))
  writeFileSync(path.join(cwd, 'package.json'), '{"private":true}')
  run(`npm install --dry-run=false --offline --no-audit --no-fund ./${filename}`)
  const installed = Object.keys(JSON.parse(readFileSync(path.join(cwd, 'package-lock.json'), 'utf8')).packages)
  assert.deepEqual(installed, ['', 'node_modules/br-vo'], 'br-vo must not install anything else')

  // Without zod: only the main entry has to work.
  run(`node -e "require('br-vo').CPF.isValid('52998224725') || process.exit(1)"`)
  run(`node --input-type=module -e "import { CPF } from 'br-vo'; CPF.isValid('52998224725') || process.exit(1)"`)

  symlinkSync(path.join(root, 'node_modules/zod'), path.join(cwd, 'node_modules/zod'), 'junction')
  run(`node -e "require('br-vo/zod').cpfTransformSchema().parse('52998224725')"`)
  run(`node --input-type=module -e "import { cpfTransformSchema as s } from 'br-vo/zod'; s().parse('52998224725')"`)

  run('npx --no-install br-vo add all docs')
  run('npx --no-install br-vo status --check')

  // The package and the generated code export the same types.
  const docs = ['CPF', 'CNPJ', 'CNH', 'RENAVAM', 'PIS', 'TITULO', 'CNS', 'CEP', 'PLACA']
  const types = docs.flatMap((d) => [`Valid${d}`, `${d}ValueObject`, `${d}Type`]).join(', ')
  for (const [file, from] of [['pkg', 'br-vo'], ['copy', './src/domain/documents']]) {
    writeFileSync(path.join(cwd, `${file}.ts`), `import type { ${types} } from '${from}'\nexport type All = [${types}]\n`)
  }
  run(`node "${path.join(root, 'node_modules/typescript/bin/tsc')}" --noEmit --strict --target es2022 --module esnext --moduleResolution bundler pkg.ts copy.ts`)
  // A document from the package fits where the generated code asks for one, and the other way around.
  const swap = docs.map((d) => `export const ${d}s: [Pkg.${d}ValueObject, Copy.${d}ValueObject] = [Copy.${d}.empty(), Pkg.${d}.empty()]
export const valid${d}s = ${d}s.flatMap((vo): (Pkg.Valid${d} & Copy.Valid${d})[] => (vo.valid ? [vo] : []))`)
  writeFileSync(path.join(cwd, 'swap.ts'), ["import * as Pkg from 'br-vo'", "import * as Copy from './src/domain/documents'", ...swap].join('\n'))
  run(`node "${path.join(root, 'node_modules/typescript/bin/tsc')}" --noEmit --strict --skipLibCheck --target es2022 --module esnext --moduleResolution bundler swap.ts`)
  // The same goes for the CommonJS and ESM types of the package.
  writeFileSync(path.join(cwd, 'cjs.cts'), "import { CPF } from 'br-vo'\nexport { CPF }\nexport const cpf = CPF.empty()\n")
  writeFileSync(path.join(cwd, 'esm.mts'), "import { CPF } from 'br-vo'\nimport { transformSchema } from 'br-vo/zod'\nimport * as cjs from './cjs.cjs'\nCPF.empty().equals(cjs.cpf)\ntransformSchema(cjs.CPF)\n")
  run(`node "${path.join(root, 'node_modules/typescript/bin/tsc')}" --noEmit --strict --skipLibCheck --target es2022 --module nodenext --moduleResolution nodenext cjs.cts esm.mts`)
  // Classic resolution ("moduleResolution": "node") reads typesVersions instead of exports.
  writeFileSync(path.join(cwd, 'classic.ts'), "import { cpfTransformSchema } from 'br-vo/zod'\ncpfTransformSchema()\n")
  run(`node "${path.join(root, 'node_modules/typescript/bin/tsc')}" --noEmit --strict --skipLibCheck --target es2022 --module commonjs --moduleResolution node classic.ts`)

  // Importing one document must not bundle the others.
  const stdin = { contents: "import { CPF } from 'br-vo'; console.log(CPF)", resolveDir: cwd }
  const { outputFiles } = await build({ stdin, bundle: true, minify: true, format: 'esm', write: false })
  assert.ok(!outputFiles[0].text.includes('placa'), 'unused documents are not tree-shaken')
  console.log('smoke test ok')
} finally {
  rmSync(cwd, { recursive: true, force: true })
}
