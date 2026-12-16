/**
 * @fileoverview CNS (Cartão Nacional de Saúde / Cartão SUS): 15 digits, following
 * the DATASUS rules. Numbers starting with 7, 8 or 9 are provisional: their weighted
 * sum (weights 15..1) must be a multiple of 11. Numbers starting with 1 or 2 are
 * definitive: the last 4 digits are regenerated from the first 11 (the PIS).
 * @module br-vo/documents/cns
 */
import { defineDocument, weightedSum, type DocumentVO } from '../core'

const WEIGHTS = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]

/**
 * @example
 * CNS.create('898 0010 0001 0009').getType() // 'provisional'
 */
export const CNS = defineDocument({
  kind: 'cns',
  message: 'CNS inválido',
  length: 15,
  mask: '### #### #### ####',
  validate(value) {
    if (!/^[12789]\d{14}$/.test(value)) return null
    const d = Array.from(value, Number)
    if (value[0] > '2') return weightedSum(d, WEIGHTS) % 11 === 0 ? 'provisional' : null
    const sum = weightedSum(d, WEIGHTS.slice(0, 11))
    const dv = (11 - (sum % 11)) % 11
    const expected = dv === 10 ? `001${11 - ((sum + 2) % 11)}` : `000${dv}`
    return value.slice(11) === expected ? 'definitive' : null
  },
})

export type CNSValueObject = DocumentVO<'cns', 'definitive' | 'provisional'>
