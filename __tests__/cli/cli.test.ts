/**
 * @fileoverview In-process integration tests for the br-vo CLI commands.
 */
import fs from 'fs'
import path from 'path'
import { spawn, spawnSync } from 'child_process'
import childProcess from 'child_process'
import { describe, expect, it, vi } from 'vitest'
import { makeTmp, runCli } from './helpers'

const { run } = require('../../bin/cli.js')

const DEST = 'src/domain/documents'
const exists = (cwd: string, rel: string) => fs.existsSync(path.join(cwd, DEST, rel))
const read = (cwd: string, rel: string) => fs.readFileSync(path.join(cwd, DEST, rel), 'utf8')

describe('br-vo CLI', () => {
  describe('general', () => {
    it('prints help and version', async () => {
      const cwd = makeTmp()
      expect((await runCli(cwd, ['--help'])).out).toContain('Usage:')
      expect((await runCli(cwd, ['-h'])).code).toBe(0)
      expect((await runCli(cwd, ['--help', '-q'])).out).toContain('Usage:')
      expect((await runCli(cwd, ['--version', '-q'])).out).toMatch(/^br-vo/)
      expect((await runCli(cwd, ['--version'])).out).toMatch(/^br-vo \d+\.\d+\.\d+/)
      const none = await runCli(cwd, [])
      expect(none.code).toBe(0)
      expect(none.out).toContain('Usage:')
    })

    it('fails on unknown command/option/module and missing option values', async () => {
      const cwd = makeTmp()
      expect((await runCli(cwd, ['nope'])).err).toContain('Unknown command')
      expect((await runCli(cwd, ['nope'])).code).toBe(1)
      expect((await runCli(cwd, ['add', 'x', '--wat'])).err).toContain('Unknown option')
      expect((await runCli(cwd, ['add', 'zzz'])).err).toContain('Unknown module')
      expect((await runCli(cwd, ['add', 'cpf', '--dir'])).err).toContain('--dir requires')
      expect((await runCli(cwd, ['add', 'cpf', '--lang'])).err).toContain('--lang requires')
      const bad = await runCli(cwd, ['bogus', 'extra'])
      expect(bad.code).toBe(1)
    })

    it('treats names of Object.prototype members as unknown', async () => {
      const cwd = makeTmp()
      for (const name of ['constructor', 'toString', '__proto__']) {
        for (const args of [['add', 'cpf', name], ['add', name], ['add', 'cpf', name.toUpperCase()]]) {
          const r = await runCli(cwd, args)
          expect(r.code).toBe(1)
          expect(r.err).toContain(`Unknown module "${args[args.length - 1]}"`)
        }
        expect((await runCli(cwd, [name])).err).toContain(`Unknown command: ${name}`)
      }
      expect(fs.readdirSync(cwd)).toEqual([])
    })

    it('accepts --flag=value only for options that take a value', async () => {
      const cwd = makeTmp()
      expect((await runCli(cwd, ['add', 'cpf', '--dir=lib/a=b', '--lang=pt'])).out).toContain('Concluído')
      expect(fs.existsSync(path.join(cwd, 'lib/a=b/cpf/rules.ts'))).toBe(true)
      expect((await runCli(cwd, ['add', 'cpf', '--dir=-x'])).code).toBe(0)
      expect(fs.existsSync(path.join(cwd, '-x/cpf/rules.ts'))).toBe(true)
      expect((await runCli(cwd, ['add', 'cpf', '--force=x'])).err).toContain('Unknown option: --force=x')
    })

    it('rejects an empty value, or one that looks like an option', async () => {
      const cwd = makeTmp()
      for (const args of [['--dir='], ['--dir', '-x'], ['--dir', '--force']]) {
        const r = await runCli(cwd, ['add', 'cpf', ...args])
        expect([r.code, r.err]).toEqual([1, expect.stringContaining('--dir requires a path')])
      }
      for (const args of [['--lang='], ['--lang', '-x']]) {
        const r = await runCli(cwd, ['add', 'cpf', ...args])
        expect([r.code, r.err]).toEqual([1, expect.stringContaining('--lang requires')])
      }
      expect(fs.readdirSync(cwd)).toEqual([])
    })

    it('reports unexpected (non-CliError) failures', async () => {
      const cwd = makeTmp()
      const blocker = path.join(cwd, 'src')
      fs.writeFileSync(blocker, 'a file where a directory should be')
      const r = await runCli(cwd, ['add', 'cpf'])
      expect(r.code).toBe(1)
      expect(r.err).toContain('Unexpected error')
    })

    it('respects --quiet and --lang / env language', async () => {
      const cwd = makeTmp()
      const quiet = await runCli(cwd, ['add', 'cpf', '-q'])
      expect(quiet.out).toBe('')
      expect(exists(cwd, 'cpf/rules.ts')).toBe(true)
      expect((await runCli(cwd, ['list', '--lang', 'pt'])).out).toContain('Documentos:')
      expect((await runCli(cwd, ['list'], { env: { LANG: 'pt_BR.UTF-8' } })).out).toContain('Documentos:')
    })

    it('uses colors only when enabled', async () => {
      const cwd = makeTmp()
      expect((await runCli(cwd, ['list'], { color: true })).out).toContain('\x1b[')
      expect((await runCli(cwd, ['list'])).out).not.toContain('\x1b[')
    })
  })

  describe('list', () => {
    it('shows documents, add-ons and optional flags', async () => {
      const { out } = await runCli(makeTmp(), ['list'])
      expect(out).toContain('renavam')
      expect(out).toContain('Add-ons')
      expect(out).toContain('optional')
    })
  })

  describe('add', () => {
    it('generates a document folder from the templates and the barrel', async () => {
      const cwd = makeTmp()
      const r = await runCli(cwd, ['add', 'cpf'])
      expect(r.code).toBe(0)
      expect(exists(cwd, 'cpf/rules.ts')).toBe(true)
      expect(read(cwd, 'cpf/factory/createCPF.ts')).toContain('export function createCPF(')
      expect(read(cwd, 'cpf/types.ts')).toContain("readonly kind: 'cpf'")
      expect(exists(cwd, 'cnpj')).toBe(false)
      expect(exists(cwd, 'cpf/schemas.ts')).toBe(false)
      expect(exists(cwd, 'cpf/AGENTS.md')).toBe(false)
      expect(read(cwd, 'index.ts')).toContain('export * from "./cpf"')
      expect(read(cwd, 'index.ts')).not.toContain('TransformSchema')
    })

    it('requires a document, and applies add-ons to every installed document', async () => {
      const cwd = makeTmp()
      const none = await runCli(cwd, ['add', 'zod'])
      expect(none.code).toBe(1)
      expect(none.err).toContain('Choose at least one document')

      await runCli(cwd, ['add', 'cpf', 'cnh'])
      await runCli(cwd, ['add', 'zod'])
      expect(exists(cwd, 'cpf/schemas.ts')).toBe(true)
      expect(exists(cwd, 'cnh/schemas.ts')).toBe(true)
      expect(read(cwd, 'index.ts')).toContain('export { cnhTransformSchema } from "./cnh/schemas"')

      await runCli(cwd, ['add', 'cep'])
      expect(exists(cwd, 'cep/schemas.ts')).toBe(true)
    })

    it('supports --dir, all and docs', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'all', 'docs', '--dir', 'lib/c'])
      expect(fs.existsSync(path.join(cwd, 'lib/c/cpf/schemas.ts'))).toBe(true)
      expect(fs.existsSync(path.join(cwd, 'lib/c/placa/AGENTS.md'))).toBe(true)
    })

    it('ignores the case of document and add-on names', async () => {
      const cwd = makeTmp()
      expect((await runCli(cwd, ['add', 'CPF', 'Zod'])).code).toBe(0)
      expect(exists(cwd, 'cpf/schemas.ts')).toBe(true)
      expect((await runCli(cwd, ['update', 'Cpf', 'ZOD'])).code).toBe(0)
      expect((await runCli(cwd, ['update', 'ALL'])).code).toBe(0)
      expect((await runCli(cwd, ['update', 'CNH'])).err).toContain('Not installed: cnh')
    })

    it('adds an add-on to every installed document, keeping their edits', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cnpj'])
      fs.appendFileSync(path.join(cwd, DEST, 'cnpj/rules.ts'), '// mine\n')
      expect((await runCli(cwd, ['add', 'cpf', 'zod', '--force'])).code).toBe(0)
      expect(read(cwd, 'cnpj/rules.ts')).toContain('// mine')
      const targets = [...read(cwd, 'index.ts').matchAll(/^export .* from "\.\/(.+)"/gm)].map((m) => m[1]!)
      expect(targets).toEqual(['cpf', 'cnpj', 'cpf/schemas', 'cnpj/schemas'])
      for (const target of targets) expect(exists(cwd, target) || exists(cwd, `${target}.ts`)).toBe(true)
    })

    it('reports a schemas.ts of the user, and only exports the schemas that exist', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cnpj'])
      const mine = path.join(cwd, DEST, 'cnpj/schemas.ts')
      fs.writeFileSync(mine, 'export const mine = 1\n')
      expect((await runCli(cwd, ['add', 'cpf', 'zod'])).out).toContain('~ cnpj/schemas.ts (differs')
      expect(read(cwd, 'index.ts')).toContain('cpfTransformSchema')
      expect(read(cwd, 'index.ts')).not.toContain('cnpjTransformSchema')
      expect((await runCli(cwd, ['status'])).out).not.toContain('index.ts (does not match')

      expect((await runCli(cwd, ['add', 'cpf', '--force'])).code).toBe(0) // zod was not asked for
      expect(fs.readFileSync(mine, 'utf8')).toContain('mine')
      expect((await runCli(cwd, ['add', 'cpf', 'zod', '--diff'])).out).toContain('-export const mine = 1')
      await runCli(cwd, ['add', 'cpf', 'zod', '--force'])
      expect(read(cwd, 'cnpj/schemas.ts')).toContain('cnpjTransformSchema')
      expect(read(cwd, 'index.ts')).toContain('cnpjTransformSchema')
    })

    it('writes an AGENTS.md that stays valid when zod is added later', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf', 'docs'])
      expect(read(cwd, 'cpf/AGENTS.md')).toContain('Only with the zod add-on')
      expect((await runCli(cwd, ['add', 'zod'])).out).toContain('= cpf/AGENTS.md (unchanged)')
      expect((await runCli(cwd, ['status', '--check'])).code).toBe(0)
    })

    it('uses a tsconfig alias in the barrel example', async () => {
      const cwd = makeTmp()
      fs.writeFileSync(
        path.join(cwd, 'tsconfig.json'),
        JSON.stringify({ compilerOptions: { paths: { '@/*': ['./src/*'] } } })
      )
      await runCli(cwd, ['add', 'cpf'])
      expect(read(cwd, 'index.ts')).toContain('from "@/domain/documents"')
    })

    it('does not write anything with --dry-run or --diff', async () => {
      const cwd = makeTmp()
      const dry = await runCli(cwd, ['add', 'cpf', '--dry-run'])
      expect(dry.out).toContain('Dry run')
      expect(dry.out).toContain('Nothing was changed')
      expect(fs.existsSync(path.join(cwd, 'src'))).toBe(false)
      const diff = await runCli(cwd, ['add', 'cpf', '--diff'])
      expect(diff.out).toContain('Diff:')
      expect(fs.existsSync(path.join(cwd, 'src'))).toBe(false)
    })

    it('keeps locally modified files, shows diffs and leaves unchanged files alone', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf'])
      fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// mine\n')
      const again = await runCli(cwd, ['add', 'cpf'])
      expect(again.out).toContain('differs from the package, kept')
      expect(again.out).toContain('(unchanged)')
      expect(read(cwd, 'cpf/rules.ts')).toContain('// mine')
      const diff = await runCli(cwd, ['add', 'cpf', '--diff'])
      expect(diff.out).toContain('-// mine')
    })

    it('--diff shows what changes in index.ts, and nothing when it stays the same', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf'])
      expect((await runCli(cwd, ['add', 'cpf', '--diff'])).out).not.toContain('local/index.ts')
      expect((await runCli(cwd, ['add', 'cnh', 'zod', '--diff'])).out).toMatch(/\+export \* from "\.\/cnh"[^]*\+export \{ cpfTransformSchema/)
      fs.writeFileSync(path.join(cwd, DEST, 'index.ts'), '// custom\n')
      expect((await runCli(cwd, ['add', 'cpf', '--diff'])).out).not.toContain('-// custom')
      expect((await runCli(cwd, ['add', 'cpf', '--diff', '--force'])).out).toContain('-// custom')
    })

    it('says that "diff" failed instead of showing an empty diff', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf'])
      fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// mine\n')
      const spy = vi.spyOn(childProcess, 'spawnSync').mockReturnValue({ status: 2, stdout: '', stderr: 'bad option' } as any)
      const r = await runCli(cwd, ['add', 'cpf', '--diff'])
      spy.mockRestore()
      expect(r.out).toContain('"diff" is missing or failed')
    })

    it('says what would happen, not what happened, with --dry-run', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf'])
      fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// mine\n')
      const { out } = await runCli(cwd, ['update', '--dry-run'])
      expect(out).toContain('Updating [cpf]')
      expect(out).toContain('! cpf/rules.ts (would be overwritten)')
      expect(out).toContain('1 to write')
      expect(out).not.toMatch(/written,|\(overwritten\)|Adding/)
    })

    it('overwrites modified files with --force --yes', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf'])
      fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// mine\n')
      const r = await runCli(cwd, ['add', 'cpf', '--force', '--yes'])
      expect(r.out).toContain('(overwritten)')
      expect(read(cwd, 'cpf/rules.ts')).not.toContain('// mine')
    })

    it('asks for confirmation with --force in a terminal', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf'])
      fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// mine\n')

      const no = await runCli(cwd, ['add', 'cpf', '--force'], { isTTY: true, answers: ['n'] })
      expect(no.code).toBe(1)
      expect(no.err).toContain('Aborted')
      expect(read(cwd, 'cpf/rules.ts')).toContain('// mine')

      const yes = await runCli(cwd, ['add', 'cpf', '--force'], { isTTY: true, answers: ['y'] })
      expect(yes.code).toBe(0)
      expect(read(cwd, 'cpf/rules.ts')).not.toContain('// mine')

      fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// mine\n')
      const sim = await runCli(cwd, ['add', 'cpf', '--force', '--lang', 'pt'], { isTTY: true, answers: ['s'] })
      expect(sim.code).toBe(0)
      expect(read(cwd, 'cpf/rules.ts')).not.toContain('// mine')
    })

    it('asks before --force replaces a hand-written index.ts', async () => {
      const cwd = makeTmp()
      fs.mkdirSync(path.join(cwd, DEST), { recursive: true })
      fs.writeFileSync(path.join(cwd, DEST, 'index.ts'), 'export const mine = 1\n')
      const no = await runCli(cwd, ['add', 'cpf', '--force'], { isTTY: true, answers: ['n'] })
      expect(no.code).toBe(1)
      expect(no.out).toContain('    index.ts')
      expect(read(cwd, 'index.ts')).toBe('export const mine = 1\n')
      expect(exists(cwd, 'cpf')).toBe(false)
    })

    it('ignores CRLF line endings, except in real changes', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf'])
      const file = path.join(cwd, DEST, 'cpf/rules.ts')
      fs.writeFileSync(file, read(cwd, 'cpf/rules.ts').replace(/\n/g, '\r\n'))
      expect((await runCli(cwd, ['status', '--check'])).code).toBe(0)

      fs.appendFileSync(file, '// mine\r\n')
      const { out } = await runCli(cwd, ['add', 'cpf', '--diff'])
      const changed = out.split('\n').filter((line) => /^ {4}[-+](?![-+])/.test(line))
      expect(changed.map((line) => line.trim())).toEqual(['-// mine'])
    })

    it('regenerates a generated barrel but keeps a customized one', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf'])
      await runCli(cwd, ['add', 'cnpj'])
      expect(read(cwd, 'index.ts')).toContain('./cnpj')

      fs.writeFileSync(path.join(cwd, DEST, 'index.ts'), '// custom\n')
      const r = await runCli(cwd, ['add', 'zod'])
      expect(r.out).toContain('customized, kept')
      expect(read(cwd, 'index.ts')).toBe('// custom\n')

      await runCli(cwd, ['add', 'zod', '--force', '--yes'])
      expect(read(cwd, 'index.ts')).toContain('cpfTransformSchema')
    })

    it('hints missing npm packages with the right package manager, and stays quiet when installed', async () => {
      const cwd = makeTmp()
      fs.writeFileSync(path.join(cwd, 'pnpm-lock.yaml'), '')
      expect((await runCli(cwd, ['add', 'cpf', 'zod'])).out).toContain('pnpm add zod')
      fs.writeFileSync(path.join(cwd, 'package.json'), JSON.stringify({ dependencies: { zod: '^3' } }))
      expect((await runCli(cwd, ['add', 'cpf', 'zod'])).out).not.toContain('Install required packages')
    })

    it('without modules: prints usage when not interactive, picker in a terminal', async () => {
      const cwd = makeTmp()
      const plain = await runCli(cwd, ['add'])
      expect(plain.code).toBe(1)
      expect(plain.out).toContain('Usage:')

      const picked = await runCli(cwd, ['add'], { isTTY: true, answers: ['1, cnh'] })
      expect(picked.code).toBe(0)
      expect(exists(cwd, 'cpf/rules.ts')).toBe(true)
      expect(exists(cwd, 'cnh/rules.ts')).toBe(true)

      const empty = await runCli(cwd, ['add'], { isTTY: true, answers: [''] })
      expect(empty.err).toContain('No module selected')

      const unknownNumber = await runCli(cwd, ['add'], { isTTY: true, answers: ['99'] })
      expect(unknownNumber.err).toContain('Unknown module "99"')
    })
  })

  describe('end of input at a question', () => {
    it('aborts without writing', async () => {
      const cwd = makeTmp()
      const picker = await runCli(cwd, ['add'], { isTTY: true, answers: [null] })
      expect([picker.code, picker.err]).toEqual([1, expect.stringContaining('Aborted')])
      expect(fs.readdirSync(cwd)).toEqual([])

      await runCli(cwd, ['add', 'cpf'])
      fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// mine\n')
      const confirm = await runCli(cwd, ['update'], { isTTY: true, answers: [null] })
      expect([confirm.code, confirm.err]).toEqual([1, expect.stringContaining('Aborted')])
      expect(read(cwd, 'cpf/rules.ts')).toContain('// mine')
    })

    it('settles the real prompt', () => {
      const script = `const cli = require(process.argv[1])
        cli.run(['add', '--lang', 'en'], { ...cli.defaultIO(), isTTY: true }).then((code) => process.exit(code))`
      const cli = path.resolve(__dirname, '../../bin/cli.js')
      const r = spawnSync(process.execPath, ['-e', script, cli], { cwd: makeTmp(), encoding: 'utf8', input: '' })
      expect([r.status, r.stderr]).toEqual([1, expect.stringContaining('Aborted')])
    })
  })

  describe('status', () => {
    it('reports nothing installed', async () => {
      const r = await runCli(makeTmp(), ['status'])
      expect(r.out).toContain('No br-vo documents installed')
      expect(r.code).toBe(0)
      expect((await runCli(makeTmp(), ['status', '--check'])).code).toBe(1)
    })

    it('detects a generated index.ts that exports deleted files; update fixes it', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf', 'cnh', 'zod'])
      fs.rmSync(path.join(cwd, DEST, 'cpf'), { recursive: true })
      const stale = await runCli(cwd, ['status', '--check'])
      expect(stale.code).toBe(1)
      expect(stale.out).toContain('index.ts (does not match')

      expect((await runCli(cwd, ['update'])).code).toBe(0)
      expect(read(cwd, 'index.ts')).not.toContain('./cpf')
      expect((await runCli(cwd, ['status', '--check'])).code).toBe(0)
    })

    it('does not check a customized index.ts', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf'])
      fs.writeFileSync(path.join(cwd, DEST, 'index.ts'), 'export const mine = 1\n')
      expect((await runCli(cwd, ['status', '--check'])).code).toBe(0)
    })

    it('reports clean, modified, missing and partial states; --check sets the exit code', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf', 'zod'])
      const clean = await runCli(cwd, ['status', '--check'])
      expect(clean.out).toContain('All installed files match')
      expect(clean.out).toMatch(/zod\s+installed/)
      expect(clean.code).toBe(0)

      fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// mine\n')
      fs.rmSync(path.join(cwd, DEST, 'cpf/utils/format.ts'))
      const dirty = await runCli(cwd, ['status', '--check'])
      expect(dirty.out).toContain('cpf/rules.ts (differs)')
      expect(dirty.out).toContain('cpf/utils/format.ts (missing)')
      expect(dirty.out).toContain('partial')
      expect(dirty.code).toBe(1)
      expect((await runCli(cwd, ['status'])).code).toBe(0)
    })
  })

  describe('update', () => {
    it('fails when nothing is installed', async () => {
      const r = await runCli(makeTmp(), ['update'])
      expect(r.code).toBe(1)
      expect(r.err).toContain('No installed documents')
    })

    it('never overwrites edits without a terminal unless --yes or --force is passed', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf'])
      expect((await runCli(cwd, ['update'])).code).toBe(0)

      const edit = () => fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// mine\n')
      edit()
      const refused = await runCli(cwd, ['update'])
      expect(refused.code).toBe(1)
      expect(refused.out).toContain('    cpf/rules.ts')
      expect(refused.err).toContain('1 file(s) differ')
      expect(read(cwd, 'cpf/rules.ts')).toContain('// mine')

      for (const flag of ['--yes', '--force']) {
        expect((await runCli(cwd, ['update', flag])).code).toBe(0)
        expect(read(cwd, 'cpf/rules.ts')).not.toContain('// mine')
        edit()
      }
    })

    it('--diff shows what would be overwritten, without writing', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf'])
      fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// mine\n')
      const r = await runCli(cwd, ['update', '--diff'])
      expect(r.code).toBe(0)
      expect(r.out).toContain('-// mine')
      expect(read(cwd, 'cpf/rules.ts')).toContain('// mine')
    })

    it('restores any single missing file', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf', 'cnpj', 'zod', 'docs'])
      const files = (fs.readdirSync(path.join(cwd, DEST), { recursive: true }) as string[]).filter((f) => /^(cpf.*|index)\.\w+$/.test(f))
      expect(files.length).toBeGreaterThan(15)
      for (const file of files) {
        fs.rmSync(path.join(cwd, DEST, file))
        expect([file, (await runCli(cwd, ['status', '--check'])).code]).toEqual([file, 1])
        expect([file, (await runCli(cwd, ['update'])).code]).toEqual([file, 0])
        expect([file, (await runCli(cwd, ['status', '--check'])).code]).toEqual([file, 0])
      }
    })

    it('restores schemas.ts when the only document installed lost it', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf', 'zod'])
      fs.rmSync(path.join(cwd, DEST, 'cpf/schemas.ts'))
      const status = await runCli(cwd, ['status', '--check'])
      expect([status.code, status.out]).toEqual([1, expect.stringContaining('cpf/schemas.ts (missing)')])
      expect((await runCli(cwd, ['update'])).code).toBe(0)
      expect(exists(cwd, 'cpf/schemas.ts')).toBe(true)
      expect(read(cwd, 'index.ts')).toContain('cpfTransformSchema')
      expect((await runCli(cwd, ['status', '--check'])).code).toBe(0)
    })

    it('--force regenerates a customized index.ts, as its message says; --yes does not', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf'])
      fs.writeFileSync(path.join(cwd, DEST, 'index.ts'), '// custom\n')
      expect((await runCli(cwd, ['update', '--yes'])).out).toContain('use --force to regenerate')
      expect(read(cwd, 'index.ts')).toBe('// custom\n')

      const no = await runCli(cwd, ['update', '--force'], { isTTY: true, answers: ['n'] })
      expect([no.code, no.out]).toEqual([1, expect.stringContaining('    index.ts')])
      expect(read(cwd, 'index.ts')).toBe('// custom\n')
      expect((await runCli(cwd, ['update', '--force', '--yes'])).code).toBe(0)
      expect(read(cwd, 'index.ts')).toContain('export * from "./cpf"')
    })

    it('leaves a folder that br-vo did not write alone', async () => {
      const cwd = makeTmp()
      fs.mkdirSync(path.join(cwd, DEST, 'cpf'), { recursive: true })
      fs.writeFileSync(path.join(cwd, DEST, 'cpf/index.ts'), 'export const mine = 1\n')
      await runCli(cwd, ['add', 'cnpj', 'zod'])
      expect(fs.readdirSync(path.join(cwd, DEST, 'cpf'))).toEqual(['index.ts'])
      expect(read(cwd, 'index.ts')).not.toContain('./cpf')
    })

    it('refuses documents that are not installed; "all" means the installed ones', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf'])
      const r = await runCli(cwd, ['update', 'cpf', 'cnh'])
      expect(r.code).toBe(1)
      expect(r.err).toContain('Not installed: cnh')
      expect((await runCli(cwd, ['update', 'all'])).code).toBe(0)
      expect(exists(cwd, 'cnh')).toBe(false)
    })

    it('writes all of a long output to a slow pipe', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf'])
      fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// mine\n'.repeat(20_000))
      const child = spawn(process.execPath, [path.resolve(__dirname, '../../bin/cli.js'), 'update', '--diff', '--lang', 'en'], { cwd })
      const closed = new Promise((resolve) => child.on('close', resolve))
      await new Promise((resolve) => setTimeout(resolve, 700))
      let out = ''
      child.stdout.on('data', (chunk) => (out += chunk))
      await closed
      expect(out.length).toBeGreaterThan(100_000)
      expect(out).toContain('Nothing was changed on disk')
    })

    it('works as a real process', () => {
      const cwd = makeTmp()
      const cli = (...args: string[]) =>
        spawnSync(process.execPath, [path.resolve(__dirname, '../../bin/cli.js'), ...args], { cwd, encoding: 'utf8', input: '' })
      expect(cli('add', 'cpf', '--lang', 'en').status).toBe(0)
      fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// mine\n')
      const refused = cli('update', '--lang', 'en')
      expect(refused.status).toBe(1)
      expect(refused.stderr).toContain('1 file(s) differ')
      expect(read(cwd, 'cpf/rules.ts')).toContain('// mine')
    })

    it('re-syncs installed modules, restores missing files and keeps a custom barrel', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf', 'cnh'])
      fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// mine\n')
      fs.rmSync(path.join(cwd, DEST, 'cnh/types.ts'))
      fs.writeFileSync(path.join(cwd, DEST, 'index.ts'), '// custom\n')
      const r = await runCli(cwd, ['update', '--yes'])
      expect(r.code).toBe(0)
      expect(read(cwd, 'cpf/rules.ts')).not.toContain('// mine')
      expect(exists(cwd, 'cnh/types.ts')).toBe(true)
      expect(read(cwd, 'index.ts')).toBe('// custom\n')
      expect((await runCli(cwd, ['update', 'cpf', '--yes'])).code).toBe(0)
      expect((await runCli(cwd, ['update', 'zod', '--yes'])).code).toBe(0)
      expect(exists(cwd, 'cnh/schemas.ts')).toBe(true)
    })
  })

  describe('--quiet and --lang', () => {
    it('--quiet still shows what a question is about', async () => {
      const cwd = makeTmp()
      const menu = await runCli(cwd, ['add', '--quiet'], { isTTY: true, answers: ['cpf'] })
      expect(menu.out).toContain('1) cpf')
      expect(menu.out).not.toContain('cpf/rules.ts')
      fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// mine\n')
      const question = await runCli(cwd, ['update', '--quiet'], { isTTY: true, answers: ['n'] })
      expect(question.out).toContain('    cpf/rules.ts')
      expect(read(cwd, 'cpf/rules.ts')).toContain('// mine')
    })

    it('--quiet prints nothing when there is no question', async () => {
      const cwd = makeTmp()
      expect((await runCli(cwd, ['add', 'cpf', '--quiet'], { isTTY: true })).out).toBe('')
      fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// mine\n')
      const refused = await runCli(cwd, ['update', '--quiet'])
      expect([refused.code, refused.out]).toEqual([1, ''])
      expect(refused.err).toContain('1 file(s) differ')
    })

    it('rejects a language that does not exist', async () => {
      for (const args of [['--lang', 'fr'], ['--lang=fr']]) {
        const r = await runCli(makeTmp(), ['list', ...args])
        expect([r.code, r.out]).toEqual([1, ''])
        expect(r.err).toContain('--lang requires "en" or "pt"')
      }
    })
  })

  describe('hostile projects', () => {
    it('does not write through a broken link', async () => {
      const cwd = makeTmp()
      const outside = path.join(makeTmp(), 'created')
      fs.mkdirSync(path.join(cwd, DEST, 'cpf'), { recursive: true })
      for (const file of ['index.ts', 'cpf/types.ts']) fs.symlinkSync(outside, path.join(cwd, DEST, file))
      for (const flags of [[], ['--force', '--yes']]) {
        const r = await runCli(cwd, ['add', 'cpf', ...flags])
        expect(r.out).toMatch(/~ index\.ts \(kept: it is a link/)
        expect(r.out).toMatch(/~ cpf\/types\.ts \(kept: it is a link/)
        expect(fs.existsSync(outside)).toBe(false)
      }
      expect(exists(cwd, 'cpf/rules.ts')).toBe(true)
    })

    it('does not write in a document folder that is a link', async () => {
      const cwd = makeTmp()
      const outside = makeTmp()
      fs.mkdirSync(path.join(cwd, DEST), { recursive: true })
      fs.symlinkSync(outside, path.join(cwd, DEST, 'cpf'), 'junction')
      for (const flags of [[], ['--force', '--yes']]) {
        const r = await runCli(cwd, ['add', 'cpf', 'cnpj', ...flags])
        expect(r.out).toContain('~ cpf/rules.ts (kept: it is a link')
        expect(fs.readdirSync(outside)).toEqual([])
      }
      expect(exists(cwd, 'cnpj/rules.ts')).toBe(true)
    })

    it('does not read, show or overwrite the target of a link', async () => {
      const cwd = makeTmp()
      const secret = path.join(makeTmp(), 'secret')
      const text = '// @generated by br-vo\nsecret=123\n' // looks like an index.ts of ours
      fs.writeFileSync(secret, text)
      await runCli(cwd, ['add', 'cpf'])
      for (const file of ['index.ts', 'cpf/rules.ts']) {
        fs.rmSync(path.join(cwd, DEST, file))
        fs.symlinkSync(secret, path.join(cwd, DEST, file))
      }
      for (const args of [['add', 'cpf'], ['add', 'cpf', '--force', '--yes'], ['update', '--yes'], ['update', '--force'], ['update', '--diff'], ['status']]) {
        const r = await runCli(cwd, args)
        expect([args, r.code, r.out.includes('secret=123')]).toEqual([args, 0, false])
        expect(fs.readFileSync(secret, 'utf8')).toBe(text)
      }
      const status = await runCli(cwd, ['status', '--check'])
      expect([status.code, status.out]).toEqual([1, expect.stringMatching(/cpf\/rules\.ts \(link, not checked\)[^]*index\.ts \(link, not checked\)/)])
    })

    it('accepts a destination folder that is itself a link, as in a monorepo', async () => {
      const cwd = makeTmp()
      const shared = makeTmp()
      fs.mkdirSync(path.join(cwd, path.dirname(DEST)), { recursive: true })
      fs.symlinkSync(shared, path.join(cwd, DEST), 'junction')
      expect((await runCli(cwd, ['add', 'cpf'])).code).toBe(0)
      expect(fs.readdirSync(shared).sort()).toEqual(['cpf', 'index.ts'])
      expect((await runCli(cwd, ['status', '--check'])).code).toBe(0)
    })

    it('keeps files created while the confirmation is open', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf'])
      fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// mine\n')
      for (const file of ['index.ts', 'cpf/types.ts']) fs.rmSync(path.join(cwd, DEST, file))
      const ask = async () => {
        for (const file of ['index.ts', 'cpf/types.ts']) fs.writeFileSync(path.join(cwd, DEST, file), '// new\n')
        return 'y'
      }
      expect(await run(['update'], { cwd, env: {}, isTTY: true, color: false, log() {}, error() {}, ask })).toBe(0)
      expect(read(cwd, 'cpf/rules.ts')).not.toContain('// mine')
      expect([read(cwd, 'index.ts'), read(cwd, 'cpf/types.ts')]).toEqual(['// new\n', '// new\n'])
    })

    it('never lets a tsconfig alias out of the comment in index.ts', async () => {
      for (const alias of ['*/ evil(); /*/*', '\nevil();\n/*']) {
        const cwd = makeTmp()
        fs.writeFileSync(path.join(cwd, 'tsconfig.json'), JSON.stringify({ compilerOptions: { paths: { [alias]: ['./src/*'] } } }))
        await runCli(cwd, ['add', 'cpf'])
        expect(read(cwd, 'index.ts')).not.toContain('evil')
      }
    })

    it('does not send control characters of a file to the terminal', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf'])
      fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// \x1b]0;title\x07 \x9b2J a\rb\r\n')
      const r = await runCli(cwd, ['update', '--diff'])
      expect(r.out).toContain('title')
      expect(r.out).not.toMatch(/[\x00-\x08\x0b-\x1f\x7f-\x9f]/)
      expect((await runCli(cwd, ['add', 'cpf\x1b[2J'])).err).toContain('cpf\uFFFD[2J')
    })

    // Windows looks for programs in the current folder first.
    ;(process.platform === 'win32' ? it : it.skip)('never runs a "diff" found in the project', async () => {
      const cwd = makeTmp()
      await runCli(cwd, ['add', 'cpf'])
      fs.appendFileSync(path.join(cwd, DEST, 'cpf/rules.ts'), '// mine\n')
      fs.copyFileSync(path.join(process.env.SystemRoot!, 'System32/whoami.exe'), path.join(cwd, 'diff.exe'))
      const r = spawnSync(process.execPath, [path.resolve(__dirname, '../../bin/cli.js'), 'update', '--diff'], { cwd, encoding: 'utf8' })
      expect(r.stdout).toContain('-// mine')
    })
  })
})
