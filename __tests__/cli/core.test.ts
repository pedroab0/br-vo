/**
 * @fileoverview Unit tests for CLI core helpers (resolution, barrel, aliases, package manager).
 */
import fs from 'fs'
import path from 'path'
import { describe, expect, it } from 'vitest'
import { makeTmp } from './helpers'

const core = require('../../bin/lib/core')
const { createTranslator } = require('../../bin/lib/messages')
const { DOCUMENTS } = require('../../bin/lib/manifest')

const t = createTranslator('en')

describe('resolveModules', () => {
  it('splits documents and add-ons in canonical order', () => {
    expect(core.resolveModules(['zod', 'cnh', 'cpf'], t)).toEqual({ documents: ['cpf', 'cnh'], addons: ['zod'] })
  })

  it('"all" is every document plus non-optional add-ons; docs can be requested explicitly', () => {
    expect(core.resolveModules(['all'], t)).toEqual({ documents: DOCUMENTS, addons: ['zod'] })
    expect(core.resolveModules(['all', 'docs'], t).addons).toEqual(['zod', 'docs'])
  })

  it('throws a CliError for unknown modules', () => {
    expect(() => core.resolveModules(['nope'], t)).toThrow(core.CliError)
  })
})

describe('render', () => {
  it('fills the placeholders in paths and contents', () => {
    const files = core.render('cnh', [], t)
    const rels = files.map((f: { rel: string }) => f.rel)
    expect(rels).toContain('cnh/rules.ts')
    expect(rels).toContain('cnh/factory/isValidCNH.ts')
    expect(rels).not.toContain('cnh/schemas.ts')
    expect(files.every((f: { content: string }) => !/__doc__|__DOC__/.test(f.content))).toBe(true)
    expect(core.render('cnh', ['zod', 'docs'], t).map((f: { rel: string }) => f.rel)).toEqual(
      expect.arrayContaining(['cnh/schemas.ts', 'cnh/AGENTS.md'])
    )
  })

  it('copies the rules file verbatim', () => {
    const rules = core.render('cpf', [], t).find((f: { rel: string }) => f.rel === 'cpf/rules.ts')
    expect(rules.content).toBe(fs.readFileSync(path.join(core.RULES_DIR, 'cpf/rules.ts'), 'utf8'))
  })

  it('throws when the rules are missing', () => {
    expect(() => core.render('missing', [], t)).toThrow(/Source not found/)
  })
})

describe('buildIndex', () => {
  it('only references installed documents and add-ons', () => {
    const cpfOnly = core.buildIndex({ documents: ['cpf'], addons: [] })
    expect(cpfOnly).toContain('export * from "./cpf"')
    expect(cpfOnly).not.toContain('./cnpj')
    expect(cpfOnly).not.toContain('TransformSchema')
    expect(core.buildIndex({ documents: ['cnh'], addons: ['zod'] })).toContain(
      'export { cnhTransformSchema } from "./cnh/schemas"'
    )
    expect(cpfOnly.startsWith(core.GENERATED_MARKER)).toBe(true)
  })

  it('embeds the import path in the example', () => {
    expect(core.buildIndex({ documents: ['cnh'], addons: [] }, '@/domain/documents')).toContain(
      'import { CNH } from "@/domain/documents"'
    )
  })
})

describe('deriveImportPath', () => {
  it('uses a tsconfig alias (JSONC supported)', () => {
    const cwd = makeTmp()
    fs.writeFileSync(
      path.join(cwd, 'tsconfig.json'),
      `{
        // comment
        "compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["./src/*"], }, },
      }`
    )
    expect(core.deriveImportPath(cwd, path.join(cwd, 'src/domain/cnpj'))).toBe('@/domain/cnpj')
    expect(core.deriveImportPath(cwd, path.join(cwd, 'src'))).toBe('@/')
  })

  it('reads globs and URLs inside strings as text, not comments', () => {
    const cwd = makeTmp()
    fs.writeFileSync(
      path.join(cwd, 'tsconfig.json'),
      `{
        "$schema": "https://json.schemastore.org/tsconfig", // trailing comment
        /* block */ "compilerOptions": { "paths": { "@/*": ["./src/*"] } },
        "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"]
      }`
    )
    expect(core.deriveImportPath(cwd, path.join(cwd, 'src/domain'))).toBe('@/domain')
  })

  it('reads a malformed tsconfig in linear time', () => {
    const start = performance.now()
    for (const text of ['{"a":"' + '\\"'.repeat(1e5), '{' + '/*'.repeat(1e5)]) expect(() => core.parseJsonc(text)).toThrow()
    expect(performance.now() - start).toBeLessThan(1000) // about 10 ms; quadratic code takes many seconds
  })

  it('falls back to a relative path without a usable alias', () => {
    const cwd = makeTmp()
    const target = path.join(cwd, 'lib/cnpj')
    expect(core.deriveImportPath(cwd, target)).toBe('./lib/cnpj')
    fs.writeFileSync(path.join(cwd, 'tsconfig.json'), '{ not json')
    expect(core.deriveImportPath(cwd, target)).toBe('./lib/cnpj')
    fs.writeFileSync(
      path.join(cwd, 'tsconfig.json'),
      JSON.stringify({ compilerOptions: { paths: { exact: ['./x'], '@/*': ['./src/*'], '#/*': [] } } })
    )
    expect(core.deriveImportPath(cwd, target)).toBe('./lib/cnpj')
    expect(core.deriveImportPath(cwd, path.join(cwd, '../shared'))).toBe('../shared')
    expect(core.deriveImportPath(cwd, cwd)).toBe('.')
    expect(core.deriveImportPath(cwd, path.join(cwd, '..x'))).toBe('./..x')
  })

  it('skips malformed aliases and uses the next one', () => {
    const cwd = makeTmp()
    const paths = { 'a/*': [123], 'b/*': null, 'c/*': 'src', '@/*': ['./src/*'] }
    fs.writeFileSync(path.join(cwd, 'tsconfig.json'), JSON.stringify({ compilerOptions: { paths } }))
    expect(core.deriveImportPath(cwd, path.join(cwd, 'src/x'))).toBe('@/x')
  })

  it('removes trailing commas, but not the ones inside strings', () => {
    expect(core.parseJsonc('{"a": ["x,]", "y,}",], /* c */ "b": 1, // d\n}')).toEqual({ a: ['x,]', 'y,}'], b: 1 })
  })
})

describe('package manager helpers', () => {
  it.each([
    ['pnpm-lock.yaml', 'pnpm add'],
    ['yarn.lock', 'yarn add'],
    ['bun.lockb', 'bun add'],
    ['bun.lock', 'bun add'],
  ])('detects %s', (lock, expected) => {
    const cwd = makeTmp()
    fs.writeFileSync(path.join(cwd, lock), '')
    expect(core.detectPackageManager(cwd)).toBe(expected)
  })

  it('defaults to npm', () => {
    expect(core.detectPackageManager(makeTmp())).toBe('npm install')
  })

  it('detects installed packages via package.json or node_modules', () => {
    const cwd = makeTmp()
    expect(core.isPackageInstalled(cwd, 'zod')).toBe(false)
    fs.writeFileSync(path.join(cwd, 'package.json'), JSON.stringify({ devDependencies: { zod: '^3' } }))
    expect(core.isPackageInstalled(cwd, 'zod')).toBe(true)
    expect(core.isPackageInstalled(cwd, 'other')).toBe(false)
    const cwd2 = makeTmp()
    fs.mkdirSync(path.join(cwd2, 'node_modules/zod'), { recursive: true })
    expect(core.isPackageInstalled(cwd2, 'zod')).toBe(true)
    fs.writeFileSync(path.join(cwd, 'package.json'), '{}')
    expect(core.isPackageInstalled(cwd, 'zod')).toBe(false)
    fs.writeFileSync(path.join(cwd, 'package.json'), '{"dependencies":"invalid","devDependencies":{"zod":"4"}}')
    expect(core.isPackageInstalled(cwd, 'zod')).toBe(true)
    expect(core.isPackageInstalled(cwd, 'toString')).toBe(false)
  })
})
