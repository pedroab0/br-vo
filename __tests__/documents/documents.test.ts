/**
 * @fileoverview Table-driven tests for every document. Valid values were
 * cross-checked against validation-br, @brazilian-utils and js-brasil.
 */
import { CEP, CNH, CNPJ, CNS, CPF, PIS, PLACA, RENAVAM, TITULO } from '../../src'

type Case = {
  doc: { isValid(v: string): boolean; create(v: string): { getFormatted(): string; getType(): string } }
  valid: [raw: string, formatted: string, type: string][]
  invalid: string[]
}

const cases: Record<string, Case> = {
  CPF: {
    doc: CPF,
    valid: [
      ['529.982.247-25', '529.982.247-25', 'numeric'],
      ['11144477735', '111.444.777-35', 'numeric'],
    ],
    invalid: ['529.982.247-24', '11111111111', '1234567890', '123456789012', '5299822472A'],
  },
  CNPJ: {
    doc: CNPJ,
    valid: [
      ['11.222.333/0001-81', '11.222.333/0001-81', 'numeric'],
      ['12ABC34501DE35', '12.ABC.345/01DE-35', 'alphanumeric'],
      ['12.abc.345/01de-35', '12.ABC.345/01DE-35', 'alphanumeric'],
    ],
    invalid: ['11.222.333/0001-82', '12ABC34501DE34', '00000000000000', 'AB12C345D678XY', '1122233300018'],
  },
  CNH: {
    doc: CNH,
    valid: [
      ['02650306461', '02650306461', 'numeric'],
      ['77684769308', '77684769308', 'numeric'], // first DV >= 10 (discount rule)
      ['51022638709', '51022638709', 'numeric'], // second DV wraps around
    ],
    invalid: ['02650306462', '77684769300', '11111111111', '0265030646'],
  },
  RENAVAM: {
    doc: RENAVAM,
    valid: [['63977168580', '63977168580', 'numeric']],
    invalid: ['63977168581', '00000000000', '639771685'],
  },
  PIS: {
    doc: PIS,
    valid: [['120.56412.54-5', '120.56412.54-5', 'numeric']],
    invalid: ['12056412547', '11111111111'],
  },
  TITULO: {
    doc: TITULO,
    valid: [
      ['102385010671', '1023 8501 0671', 'numeric'],
      ['326748830116', '3267 4883 0116', 'numeric'], // SP: remainder 0 becomes 1
    ],
    invalid: ['102385010672', '326748830108', '123456782900', '123456780000'],
  },
  CNS: {
    doc: CNS,
    valid: [
      ['898 0010 0001 0009', '898 0010 0001 0009', 'provisional'],
      ['123456789010000', '123 4567 8901 0000', 'definitive'],
    ],
    invalid: ['898001000010004', '123456789010019', '312345678901234', '89800100001000'],
  },
  CEP: {
    doc: CEP,
    valid: [['01310-100', '01310-100', 'numeric']],
    invalid: ['00000-000', '0131010', 'ABCDE123'],
  },
  PLACA: {
    doc: PLACA,
    valid: [
      ['abc-1234', 'ABC-1234', 'old'],
      ['BRA2E19', 'BRA2E19', 'mercosul'],
    ],
    invalid: ['AB12345', 'ABC12D3', 'ABCD123', 'ABC123'],
  },
}

describe.each(Object.entries(cases))('%s', (_, { doc, valid, invalid }) => {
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

  it('picks the plate mask from the 5th character', () => {
    expect(PLACA.maskInput('abc1')).toBe('ABC1')
    expect(PLACA.maskInput('abc12')).toBe('ABC-12')
    expect(PLACA.maskInput('abc1d')).toBe('ABC1D')
    expect(PLACA.maskInput('ABC-1D23')).toBe('ABC1D23')
  })
})
