/**
 * @fileoverview Shared helpers for CLI tests: in-process runner with captured
 * output and temporary project directories.
 */
import fs from 'fs'
import os from 'os'
import path from 'path'
import { afterAll } from 'vitest'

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

const created: string[] = []
afterAll(() => created.forEach((dir) => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 })))

/** A new empty folder, removed when the test file ends. */
export function makeTmp(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'br-vo-test-'))
  created.push(dir)
  return dir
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
