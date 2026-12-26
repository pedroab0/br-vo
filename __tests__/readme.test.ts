/**
 * @fileoverview Runs the README: values stated in comments, CLI commands and options.
 */
import fs from 'fs'
import path from 'path'
import vm from 'vm'
import * as pkg from '../src'
import { makeTmp, runCli } from './cli/helpers'

const { parseArgs } = require('../bin/cli.js')
const readme = fs.readFileSync(path.join(__dirname, '../README.md'), 'utf8')
const blocks = (lang: string) =>
  [...readme.matchAll(new RegExp('^```' + lang + '\\n([\\s\\S]*?)^```', 'gm'))].map((m) => m[1]!).join('')

describe('README', () => {
  const examples = [...blocks('ts').matchAll(/^(\w.*?)\s+\/\/ (true|false|'[^']*')/gm)].map((m) => [m[1]!, m[2]!])

  it('has examples', () => expect(examples.length).toBeGreaterThanOrEqual(15))

  it.each(examples)('%s is %s', (code, expected) => {
    const context = { ...pkg, cpf: pkg.CPF.create('529.982.247-25') }
    expect(vm.runInNewContext(code, context)).toBe(vm.runInNewContext(expected))
  })

  it('only shows commands and options that exist', async () => {
    const cwd = makeTmp()
    for (const [, args] of blocks('bash').matchAll(/^npx br-vo ([^#\n]*)/gm)) {
      expect([args, (await runCli(cwd, args!.trim().split(/\s+/))).err]).toEqual([args, ''])
    }
    for (const [flag] of readme.matchAll(/--[a-z][a-z-]+/g)) {
      expect(() => parseArgs([flag, 'en'], (key: string) => key + flag)).not.toThrow()
    }
  })
})
