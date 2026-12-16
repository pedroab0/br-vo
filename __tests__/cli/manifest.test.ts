/**
 * @fileoverview Guards that the CLI manifest stays in sync with the real files in src/.
 */
import fs from 'fs'
import path from 'path'

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { MODULES, GENERATED_FILES } = require('../../bin/lib/manifest')

const SOURCE = path.resolve(__dirname, '../../src')

function walk(rel = ''): string[] {
  const abs = path.join(SOURCE, rel)
  return fs.readdirSync(abs).flatMap((name) => {
    if (name === '.DS_Store') return []
    const child = path.join(rel, name)
    return fs.statSync(path.join(SOURCE, child)).isDirectory() ? walk(child) : [child]
  })
}

function expand(entry: string): string[] {
  return fs.statSync(path.join(SOURCE, entry)).isDirectory() ? walk(entry) : [entry]
}

describe('CLI manifest', () => {
  it('references only paths that exist', () => {
    for (const mod of Object.values<{ files: string[] }>(MODULES)) {
      for (const f of mod.files) expect(fs.existsSync(path.join(SOURCE, f))).toBe(true)
    }
  })

  it('covers every file in src/ exactly once (except generated files)', () => {
    const claimed = (Object.values(MODULES) as { files: string[] }[]).flatMap((m) => m.files.flatMap(expand))
    const actual = walk().filter((f) => !GENERATED_FILES.includes(f))
    expect([...claimed].sort()).toEqual([...actual].sort())
  })

  it('only requires modules that exist', () => {
    for (const mod of Object.values<{ requires: string[] }>(MODULES)) {
      for (const dep of mod.requires) expect(MODULES[dep]).toBeDefined()
    }
  })
})
