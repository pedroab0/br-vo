/**
 * @fileoverview Runs the README: TypeScript examples, values stated in comments, CLI commands and options.
 */
import fs from 'fs'
import path from 'path'
import ts from 'typescript'
import vm from 'vm'
import { describe, expect, it } from 'vitest'
import * as pkg from '../src'
import { makeTmp, runCli } from './cli/helpers'

const { parseArgs } = require('../bin/cli.js')
const readme = fs.readFileSync(path.join(__dirname, '../README.md'), 'utf8')
const blocks = (lang: string) => [...readme.matchAll(new RegExp('^```' + lang + '\\n([\\s\\S]*?)^```', 'gm'))].map((m) => m[1]!)

/** Compiles each example as a file of its own, with everything the README imports. Returns the errors. */
function compile(examples: string[]): string[] {
  const dir = path.resolve(__dirname, '../__generated__', `readme-${process.pid}`)
  const sources: Record<string, string> = { 'br-vo': '../../src', 'br-vo/zod': '../../src/zod', zod: 'zod' }
  const imports = Object.entries(sources).map(([name, source]) => {
    const names = [...readme.matchAll(new RegExp(`^import \\{ (.*) \\} from '${name}'`, 'gm'))].flatMap((m) => m[1]!.split(', '))
    return `import { ${[...new Set(names)].join(', ')} } from '${source}'\n`
  })
  const given = "declare const input: string, value: unknown, form: Record<'cpf' | 'cnpj' | 'cns' | 'doc', string>\n"
  fs.mkdirSync(dir, { recursive: true })
  try {
    const files = examples.map((code, i) => {
      const body = code.replace(/^import .*\n/gm, '').replace(/^(?=.*\/\/ type error)/gm, '// @ts-expect-error\n')
      fs.writeFileSync(path.join(dir, `${i}.ts`), imports.join('') + given + body)
      return path.join(dir, `${i}.ts`)
    })
    const options = { strict: true, noEmit: true, skipLibCheck: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, types: [] }
    return ts.getPreEmitDiagnostics(ts.createProgram(files, options)).map((d) => `${path.basename(d.file?.fileName ?? '')}: ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

describe('README', () => {
  const examples = [...blocks('ts').join('').matchAll(/^(\w.*?)\s+\/\/ (true|false|'[^']*')/gm)].map((m) => [m[1]!, m[2]!])

  it('has examples', () => expect(examples.length).toBeGreaterThanOrEqual(15))

  it.each(examples)('%s is %s', (code, expected) => {
    const context = { ...pkg, cpf: pkg.CPF.create('529.982.247-25') }
    expect(vm.runInNewContext(code, context)).toBe(vm.runInNewContext(expected))
  })

  it('has TypeScript examples that compile', () => {
    expect(compile(blocks('ts'))).toEqual([])
    expect(compile(["const cpf: ValidCPF = CPF.create('')\n"])).toHaveLength(1) // the check itself works
  }, 30_000) // compiling is slow on the Windows machines of the CI

  it('only shows commands and options that exist', async () => {
    const cwd = makeTmp()
    for (const [, args] of blocks('bash').join('').matchAll(/^npx br-vo ([^#\n]*)/gm)) {
      const { code, err } = await runCli(cwd, args!.trim().split(/\s+/), { isTTY: true, answers: ['1'] })
      expect([args, code, err]).toEqual([args, 0, ''])
    }
    for (const [flag] of readme.matchAll(/--[a-z][a-z-]+/g)) {
      expect(() => parseArgs([flag, 'en'], (key: string) => key + flag)).not.toThrow()
    }
  })
})
