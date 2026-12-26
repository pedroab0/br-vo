/**
 * @fileoverview Tries every possible check digit of fixed numbers; only the right one may pass.
 *
 * The expected digits are literals calculated outside this project, from the
 * published rules, so a mistake in rules.ts cannot hide by also being here.
 */
import { describe, expect, it } from 'vitest'
import * as pkg from '../../src'
import { transformSchema } from '../../src/zod'

/** [number without check digits, right check digits (null: no digit makes it valid), what it covers] */
type Base = [base: string, digits: string | null, covers: string]

const BASES: Record<string, Base[]> = {
  CPF: [
    ['624108651', '00', 'remainders 0 and 0'],
    ['949965724', '00', 'remainders 1 and 1'],
    ['365976561', '99', 'remainders 2 and 2'],
    ['962398865', '64', 'remainders 5 and 7'],
  ],
  CNPJ: [
    ['062017736432', '00', 'numeric, remainders 1 and 1'],
    ['388586264549', '99', 'numeric, remainders 2 and 2'],
    ['12ABC34501DE', '35', 'official alphanumeric example'],
    ['AAAAAAAAAAAA', '45', "only letter 'A'"],
    ['ZZZZZZZZZZZZ', '62', "only letter 'Z'"],
    ['SDL8QSNRYYLN', '00', 'alphanumeric, remainders 0 and 0'],
    ['00V953Q3KCB6', '00', 'alphanumeric, remainders 1 and 1'],
    ['WWS1BF8R4FOK', '99', 'alphanumeric, remainders 2 and 2'],
  ],
  CNH: [
    ['801875212', '55', 'no discount'],
    ['465853978', '00', 'remainders 0 and 0'],
    ['713274652', '99', 'remainders 9 and 9'],
    ['219351982', '50', 'second remainder 10'],
    ['088960306', '03', 'first remainder 10: discount of 2'],
    ['207880785', '09', 'discount on remainder 0'],
    ['211506558', '00', 'discount on remainder 1'],
    // Some snippets give 00 here; standard mod 11 (weights 3..11 and the 1st digit × 2) gives 08.
    ['803310659', '08', 'discount on remainder 10'],
  ],
  PIS: [
    ['3572051652', '0', 'remainder 0'],
    ['2763356867', '0', 'remainder 1'],
    ['3088703211', '9', 'remainder 2'],
    ['9696674036', '4', 'remainder 7'],
  ],
  RENAVAM: [
    ['0210386190', '0', 'remainder 0'],
    ['5133368135', '0', 'remainder 1'],
    ['1279307032', '9', 'remainder 2'],
    ['8698371000', '4', 'remainder 7'],
  ],
  TITULO: [
    ['3293400501', '16', 'SP, first remainder 0'],
    ['3922911001', '08', 'SP, first remainder 10'],
    ['3624811601', '41', 'SP, second remainder 0'],
    ['6999373102', '13', 'MG, first remainder 0'],
    ['0436999202', '81', 'MG, second remainder 0'],
    ['7965211202', '30', 'MG, second remainder 10'],
    ['1021277014', '06', 'other UF, first remainder 0'],
    ['4750887414', '30', 'other UF, second remainder 0'],
    ['7513411614', '90', 'other UF, second remainder 10'],
    ['5639521328', '01', 'UF 28, first remainder 10'],
  ],
  CNS: [
    ['14512141498326', '9', 'starts with 1'],
    ['23828740840461', '7', 'starts with 2'],
    ['75482871116160', '0', 'starts with 7'],
    ['85203074360479', '6', 'starts with 8'],
    ['12170552242649', null, 'would need a check digit 10'],
  ],
}

describe.each(Object.entries(BASES))('%s accepts only the right check digits', (name, bases) => {
  const doc = (pkg as unknown as Record<string, typeof pkg.CPF>)[name]!
  const schema = transformSchema(doc)
  const size = bases[0]![1]!.length
  const endings = Array.from({ length: 10 ** size }, (_, i) => String(i).padStart(size, '0'))

  it.each(bases)('%s-%s (%s)', (base, digits) => {
    const accepted = (isValid: (value: string) => boolean) => endings.filter((ending) => isValid(base + ending))
    const expected = digits === null ? [] : [digits]

    expect(accepted((value) => doc.isValid(value))).toEqual(expected)
    expect(accepted((value) => doc.create(value).isValid())).toEqual(expected)
    expect(accepted((value) => doc.fromUnknown(value).isValid())).toEqual(expected)
    expect(accepted((value) => schema.safeParse(value).success)).toEqual(expected)
  })
})
