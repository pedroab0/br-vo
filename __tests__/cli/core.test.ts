/**
 * @fileoverview Unit tests for CLI core helpers (resolution, barrel, aliases, package manager).
 */
import fs from 'fs'
import path from 'path'
import { makeTmp } from './helpers'

// eslint-disable-next-line @typescript-eslint/no-var-requires
const core = require('../../bin/lib/core')
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { createTranslator } = require('../../bin/lib/messages')
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { DOCUMENTS } = require('../../bin/lib/manifest')

const t = createTranslator('en')

describe('resolveModules', () => {
  it('adds transitive dependencies in install order', () => {
    expect(core.resolveModules(['zod'], t)).toEqual(['core', 'zod'])
    expect(core.resolveModules(['cnh', 'cpf'], t)).toEqual(['core', 'cnh', 'cpf'])
  })

  it('"all" excludes optional modules; docs can be requested explicitly', () => {
    expect(core.resolveModules(['all'], t)).toEqual(['core', ...DOCUMENTS, 'zod'])
    expect(core.resolveModules(['all', 'docs'], t)).toContain('docs')
  })

  it('throws a CliError for unknown modules', () => {
    expect(() => core.resolveModules(['nope'], t)).toThrow(core.CliError)
  })
})

describe('collectFiles', () => {
  it('throws when the source is missing', () => {
    expect(() => core.collectFiles(makeTmp(), 'missing', t)).toThrow(/Source not found/)
  })
})

describe('buildIndex', () => {
  it('only references installed modules', () => {
    const cpfOnly = core.buildIndex(['core', 'cpf'])
    expect(cpfOnly).toContain('export * from "./core"')
    expect(cpfOnly).toContain('export * from "./documents/cpf"')
    expect(cpfOnly).not.toContain('./documents/cnpj')
    expect(cpfOnly).not.toContain('./zod')
    expect(core.buildIndex(['core', 'cnh', 'zod'])).toContain('export * from "./zod"')
    expect(cpfOnly.startsWith(core.GENERATED_MARKER)).toBe(true)
  })

  it('embeds the import path in the example', () => {
    expect(core.buildIndex(['core', 'cnh'], '@/domain/documents')).toContain('import { CNH } from "@/domain/documents"')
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
  })
})
