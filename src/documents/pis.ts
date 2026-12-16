/**
 * @fileoverview PIS/PASEP/NIT/NIS: 11 digits, one mod-11 check digit.
 * @module br-vo/documents/pis
 */
import { defineDocument, isRepeated, weightedSum, type DocumentVO } from '../core'

/**
 * @example
 * PIS.create('12056412545').getFormatted() // '120.56412.54-5'
 */
export const PIS = defineDocument({
  kind: 'pis',
  message: 'PIS/PASEP inválido',
  length: 11,
  mask: '###.#####.##-#',
  validate(value) {
    if (!/^\d{11}$/.test(value) || isRepeated(value)) return null
    const d = Array.from(value, Number)
    const rest = weightedSum(d, [3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) % 11
    const dv = rest < 2 ? 0 : 11 - rest
    return dv === d[10] ? 'numeric' : null
  },
})

export type PISValueObject = DocumentVO<'pis', 'numeric'>
