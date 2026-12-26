/**
 * @fileoverview Table-driven tests for every document (package namespaces).
 */
import { describe, expect, it } from 'vitest'
import * as pkg from '../../src'
import { CEP, CNPJ, CPF, PLACA } from '../../src'
import { CASES } from '../fixtures'

type Doc = { isValid(v: string): boolean; create(v: string): { getFormatted(): string; getType(): string } }

describe.each(Object.entries(CASES))('%s', (name, { valid, invalid }) => {
  const doc = (pkg as unknown as Record<string, Doc>)[name]!

  it.each(valid)('accepts %s', (raw, formatted, type) => {
    expect(doc.isValid(raw)).toBe(true)
    expect(doc.create(raw).getFormatted()).toBe(formatted)
    expect(doc.create(raw).getType()).toBe(type)
  })

  it.each(invalid)('rejects %s', (raw) => {
    expect(doc.isValid(raw)).toBe(false)
    expect(doc.create(raw).getType()).toBe('invalid')
    expect(doc.create(raw).getFormatted()).toBe('')
  })
})

describe('maskInput', () => {
  it('masks progressively and drops letters from numeric documents', () => {
    expect(['1', '123', '1234', '1234567', '12345678901', '123456789012'].map(CPF.maskInput)).toEqual([
      '1',
      '123',
      '123.4',
      '123.456.7',
      '123.456.789-01',
      '123.456.789-01',
    ])
    expect(CPF.maskInput('12a3')).toBe('123')
    expect(CNPJ.maskInput('12abc')).toBe('12.ABC')
    expect(CEP.maskInput('013101')).toBe('01310-1')
  })

  it.each(['CPF', 'CNH', 'RENAVAM', 'PIS', 'TITULO', 'CNS', 'CEP'])('%s drops letters', (name) => {
    expect((pkg as unknown as Record<string, typeof CPF>)[name]!.maskInput('A1B')).toBe('1')
  })

  it('picks the plate mask from the 5th character', () => {
    expect(PLACA.maskInput('abc1')).toBe('ABC1')
    expect(PLACA.maskInput('abc12')).toBe('ABC-12')
    expect(PLACA.maskInput('abc1d')).toBe('ABC1D')
    expect(PLACA.maskInput('ABC-1D23')).toBe('ABC1D23')
  })
})
