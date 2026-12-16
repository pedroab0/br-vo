/**
 * @fileoverview Tests for CLI i18n: language detection, interpolation and key parity.
 */
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { MESSAGES, detectLang, createTranslator } = require('../../bin/lib/messages')

describe('CLI messages', () => {
  it('has the same keys in every language', () => {
    expect(Object.keys(MESSAGES.pt).sort()).toEqual(Object.keys(MESSAGES.en).sort())
  })

  it('detects language from explicit value and env', () => {
    expect(detectLang('pt', {})).toBe('pt')
    expect(detectLang('xx', {})).toBe('en')
    expect(detectLang(undefined, { LANG: 'pt_BR.UTF-8' })).toBe('pt')
    expect(detectLang(undefined, { BR_VO_LANG: 'pt' })).toBe('pt')
    expect(detectLang(undefined, { LANG: 'en_US.UTF-8' })).toBe('en')
    expect(detectLang(undefined, {})).toBe('en')
  })

  it('interpolates variables and falls back for unknown keys/languages', () => {
    expect(createTranslator('en')('err.unknownModule', { name: 'x' })).toContain('"x"')
    expect(createTranslator('zz')('aborted')).toBe(MESSAGES.en.aborted)
    expect(createTranslator('en')('nope')).toBe('nope')
    expect(createTranslator('en')('err.unknownModule')).toContain('""')
  })
})
