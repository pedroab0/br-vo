/**
 * @fileoverview Guards that the CLI manifest stays in sync with src/documents and templates/.
 */
import fs from 'fs'
import path from 'path'

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { DOCUMENTS, ADDONS, RULES_FILE } = require('../../bin/lib/manifest')
// eslint-disable-next-line @typescript-eslint/no-var-requires
const core = require('../../bin/lib/core')

describe('CLI manifest', () => {
  it('lists exactly the folders in src/documents, each with rules.ts', () => {
    const folders = fs.readdirSync(core.RULES_DIR).filter((f: string) => f !== '.DS_Store')
    expect([...folders].sort()).toEqual([...DOCUMENTS].sort())
    for (const doc of DOCUMENTS) expect(fs.existsSync(path.join(core.RULES_DIR, doc, RULES_FILE))).toBe(true)
  })

  it('only references add-on files that exist in the templates', () => {
    for (const addon of Object.values<{ files: string[] }>(ADDONS)) {
      for (const f of addon.files) expect(fs.existsSync(path.join(core.TEMPLATE_DIR, f))).toBe(true)
    }
  })

  it('has a template fixture for the rules file', () => {
    expect(fs.existsSync(path.join(core.TEMPLATE_DIR, RULES_FILE))).toBe(true)
  })
})
