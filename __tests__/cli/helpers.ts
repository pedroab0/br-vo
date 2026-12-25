/**
 * @fileoverview Shared helpers for CLI tests: in-process runner with captured
 * output and temporary project directories.
 */
import fs from 'fs'
import os from 'os'
import path from 'path'

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { run } = require('../../bin/cli.js')

export interface RunResult {
  code: number
  out: string
  err: string
}

export interface RunOptions {
  isTTY?: boolean
  /** null simulates the end of input (Ctrl+D). */
  answers?: (string | null)[]
  env?: Record<string, string>
  color?: boolean
}

export function makeTmp(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'br-vo-test-'))
}

export async function runCli(cwd: string, args: string[], options: RunOptions = {}): Promise<RunResult> {
  const out: string[] = []
  const err: string[] = []
  const answers = [...(options.answers ?? [])]
  const code: number = await run(args, {
    cwd,
    env: { LANG: 'en_US.UTF-8', ...options.env },
    isTTY: options.isTTY ?? false,
    color: options.color ?? false,
    log: (m: string) => out.push(m),
    error: (m: string) => err.push(m),
    ask: async () => (answers.length ? answers.shift() : ''),
  })
  return { code, out: out.join('\n'), err: err.join('\n') }
}
