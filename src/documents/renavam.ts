/**
 * @fileoverview RENAVAM (Registro Nacional de Veículos Automotores): 11 digits,
 * one mod-11 check digit. Old 9-digit numbers must be left-padded with '00'.
 * @module br-vo/documents/renavam
 */
import { defineDocument, isRepeated, weightedSum, type DocumentVO } from '../core'

/**
 * @example
 * RENAVAM.isValid('63977168580') // true
 */
export const RENAVAM = defineDocument({
  kind: 'renavam',
  message: 'RENAVAM inválido',
  length: 11,
  mask: '###########',
  validate(value) {
    if (!/^\d{11}$/.test(value) || isRepeated(value)) return null
    const d = Array.from(value, Number)
    const dv = (weightedSum(d, [3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) * 10) % 11
    return dv % 10 === d[10] ? 'numeric' : null
  },
})

export type RENAVAMValueObject = DocumentVO<'renavam', 'numeric'>
