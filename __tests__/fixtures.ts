/**
 * @fileoverview Shared valid/invalid values per document. Valid values were
 * compared with validation-br, @brazilian-utils and js-brasil. Some of those libraries refuse
 * three títulos of SP/MG and four CNS listed here; for these the sources are the ones cited in
 * the rules.ts of each document (TSE and ANS).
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
      ['93851434099', '938.514.340-99', 'numeric'], // remainder 2 in both DVs
    ],
    invalid: ['529.982.247-24', '11111111111', '1234567890', '123456789012', '5299822472A', '52998224725é', '529982247２５'],
  },
  CNPJ: {
    valid: [
      ['11.222.333/0001-81', '11.222.333/0001-81', 'numeric'],
      ['11222333002800', '11.222.333/0028-00', 'numeric'], // remainder 1 in both DVs
      ['47024963000199', '47.024.963/0001-99', 'numeric'], // remainder 2 in both DVs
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
      ['21654662000', '21654662000', 'numeric'], // discount leaves the second DV at 0
      ['52913233708', '52913233708', 'numeric'], // discount on remainder 10
      ['69944550590', '69944550590', 'numeric'], // first DV 9, second remainder 10
    ],
    invalid: ['02650306462', '77684769300', '11111111111', '0265030646'],
  },
  RENAVAM: {
    valid: [
      ['63977168580', '63977168580', 'numeric'],
      ['85986360570', '85986360570', 'numeric'], // remainder 10
      ['566335816', '00566335816', 'numeric'], // issued before 2013: 9 digits
    ],
    invalid: ['63977168581', '00000000000', '639771685', '56633581', '10000003', '19'] /* 10000003: right digit, but only 8 digits */,
  },
  PIS: {
    valid: [
      ['120.56412.54-5', '120.56412.54-5', 'numeric'],
      ['12345670080', '123.45670.08-0', 'numeric'], // remainder 1
      ['11234567800', '112.34567.80-0', 'numeric'], // starts with a repeated digit
      ['12147017029', '121.47017.02-9', 'numeric'], // remainder 2
    ],
    invalid: ['12056412547', '11111111111', '00000000000'],
  },
  TITULO: {
    valid: [
      ['102385010671', '1023 8501 0671', 'numeric'],
      ['326748830116', '3267 4883 0116', 'numeric'], // SP: remainder 0 becomes 1
      ['001801570213', '0018 0157 0213', 'numeric'], // MG: remainder 0 becomes 1
      ['1801570213', '0018 0157 0213', 'numeric'], // the same, printed without leading zeros
      ['10191', '0000 0001 0191', 'numeric'], // shortest accepted: 5 digits, sequence 1
      ['120083760604', '1200 8376 0604', 'numeric'], // other UF: remainder 0 stays 0
      ['233204132801', '2332 0413 2801', 'numeric'], // UF 28, remainder 10
      ['338319731953', '3383 1973 1953', 'numeric'],
    ],
    invalid: [
      '0019', '102385010672', '326748830108', '123456782900', '123456780000',
      // Right DVs: UF 00 and 29, then sequence zero.
      '123456780094', '102385012976', '000000000116', '000000000302', '00116',
    ],
  },
  CNS: {
    valid: [
      ['898 0010 0001 0009', '898 0010 0001 0009', 'provisional'],
      ['769264214475496', '769 2642 1447 5496', 'definitive'], // 7 is definitive for the ANS
      ['588639454434233', '588 6394 5443 4233', 'provisional'], // the ANS accepts any first digit
      ['123456789010000', '123 4567 8901 0000', 'definitive'],
      ['238998412588292', '238 9984 1258 8292', 'definitive'],
      ['012345678901002', '012 3456 7890 1002', 'provisional'],
      ['100000000060018', '100 0000 0006 0018', 'definitive'], // DATASUS formula, '001' suffix
      ['123456789010019', '123 4567 8901 0019', 'definitive'], // fails the DATASUS formula, but the ANS accepts it
    ],
    invalid: ['898001000010004', '000000000000000', '312345678901234', '89800100001000'],
  },
  CEP: {
    valid: [
      ['01310-100', '01310-100', 'numeric'],
      ['01000-000', '01000-000', 'numeric'], // first one of the first region
      ['44444-444', '44444-444', 'numeric'], // exists, in Santo Antônio de Jesus (BA)
    ],
    invalid: ['00000-000', '00999-999', '0131010', 'ABCDE123'],
  },
  PLACA: {
    valid: [
      ['abc-1234', 'ABC-1234', 'old'],
      ['BRA2E19', 'BRA2E19', 'mercosul'],
    ],
    invalid: ['AB12345', 'ABC12D3', 'ABCD123', 'ABC123', 'ABC1234ç', 'ßC1234'],
  },
}

