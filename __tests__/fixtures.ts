/**
 * @fileoverview Shared valid/invalid values per document. Valid values were
 * cross-checked against validation-br, @brazilian-utils and js-brasil.
 */

export type Case = {
  valid: [raw: string, formatted: string, type: string][]
  invalid: string[]
}

export const CASES: Record<string, Case> = {
  CPF: {
    valid: [
      ['529.982.247-25', '529.982.247-25', 'numeric'],
      ['11144477735', '111.444.777-35', 'numeric'],
    ],
    invalid: ['529.982.247-24', '11111111111', '1234567890', '123456789012', '5299822472A'],
  },
  CNPJ: {
    valid: [
      ['11.222.333/0001-81', '11.222.333/0001-81', 'numeric'],
      ['12ABC34501DE35', '12.ABC.345/01DE-35', 'alphanumeric'],
      ['12.abc.345/01de-35', '12.ABC.345/01DE-35', 'alphanumeric'],
    ],
    invalid: ['11.222.333/0001-82', '12ABC34501DE34', '00000000000000', 'AB12C345D678XY', '1122233300018'],
  },
  CNH: {
    valid: [
      ['02650306461', '02650306461', 'numeric'],
      ['77684769308', '77684769308', 'numeric'], // first DV >= 10 (discount rule)
      ['51022638709', '51022638709', 'numeric'], // second DV wraps around
    ],
    invalid: ['02650306462', '77684769300', '11111111111', '0265030646'],
  },
  RENAVAM: {
    valid: [
      ['63977168580', '63977168580', 'numeric'],
      ['566335816', '00566335816', 'numeric'], // issued before 2013: 9 digits
    ],
    invalid: ['63977168581', '00000000000', '639771685', '56633581', '19'],
  },
  PIS: {
    valid: [['120.56412.54-5', '120.56412.54-5', 'numeric']],
    invalid: ['12056412547', '11111111111'],
  },
  TITULO: {
    valid: [
      ['102385010671', '1023 8501 0671', 'numeric'],
      ['326748830116', '3267 4883 0116', 'numeric'], // SP: remainder 0 becomes 1
      ['001801570213', '0018 0157 0213', 'numeric'], // MG: remainder 0 becomes 1
      ['1801570213', '0018 0157 0213', 'numeric'], // the same, printed without leading zeros
    ],
    invalid: ['0019', '102385010672', '326748830108', '123456782900', '123456780000'],
  },
  CNS: {
    valid: [
      ['898 0010 0001 0009', '898 0010 0001 0009', 'provisional'],
      ['769264214475496', '769 2642 1447 5496', 'provisional'],
      ['588639454434233', '588 6394 5443 4233', 'provisional'], // the ANS accepts any first digit
      ['123456789010000', '123 4567 8901 0000', 'definitive'],
      ['238998412588292', '238 9984 1258 8292', 'definitive'],
      ['100000000060018', '100 0000 0006 0018', 'definitive'], // DATASUS formula, '001' suffix
      ['123456789010019', '123 4567 8901 0019', 'definitive'], // fails the DATASUS formula, but the ANS accepts it
    ],
    invalid: ['898001000010004', '000000000000000', '312345678901234', '89800100001000'],
  },
  CEP: {
    valid: [['01310-100', '01310-100', 'numeric']],
    invalid: ['00000-000', '0131010', 'ABCDE123'],
  },
  PLACA: {
    valid: [
      ['abc-1234', 'ABC-1234', 'old'],
      ['BRA2E19', 'BRA2E19', 'mercosul'],
    ],
    invalid: ['AB12345', 'ABC12D3', 'ABCD123', 'ABC123'],
  },
}

