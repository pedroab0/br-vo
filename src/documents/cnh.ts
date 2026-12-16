/**
 * @fileoverview CNH (Carteira Nacional de Habilitação, nº de registro): 11 digits,
 * two mod-11 check digits as published by DENATRAN.
 * @module br-vo/documents/cnh
 */
import { defineDocument, isRepeated, weightedSum, type DocumentVO } from '../core'

/**
 * @example
 * CNH.isValid('02650306461') // true
 */
export const CNH = defineDocument({
  kind: 'cnh',
  message: 'CNH inválida',
  length: 11,
  mask: '###########',
  validate(value) {
    if (!/^\d{11}$/.test(value) || isRepeated(value)) return null
    const d = Array.from(value, Number)
    let dv1 = weightedSum(d, [9, 8, 7, 6, 5, 4, 3, 2, 1]) % 11
    let discount = 0
    if (dv1 >= 10) {
      dv1 = 0
      discount = 2
    }
    let dv2 = (weightedSum(d, [1, 2, 3, 4, 5, 6, 7, 8, 9]) % 11) - discount
    if (dv2 < 0) dv2 += 11
    if (dv2 >= 10) dv2 = 0
    return dv1 === d[9] && dv2 === d[10] ? 'numeric' : null
  },
})

export type CNHValueObject = DocumentVO<'cnh', 'numeric'>
