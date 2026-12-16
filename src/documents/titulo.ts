/**
 * @fileoverview Título de eleitor: 8-digit sequence + 2-digit UF code (01-28)
 * + 2 check digits. SP (01) and MG (02) turn a remainder of 0 into 1 (TSE rule).
 * @module br-vo/documents/titulo
 */
import { defineDocument, isRepeated, weightedSum, type DocumentVO } from '../core'

/**
 * @example
 * TITULO.create('102385010671').getFormatted() // '1023 8501 0671'
 */
export const TITULO = defineDocument({
  kind: 'titulo',
  message: 'Título de eleitor inválido',
  length: 12,
  mask: '#### #### ####',
  // shortcut: rejects the rare 13-digit títulos (9-digit sequence) from SP/MG; add them if users report it.
  validate(value) {
    if (!/^\d{12}$/.test(value) || isRepeated(value)) return null
    const d = Array.from(value, Number)
    const uf = d[8] * 10 + d[9]
    if (uf < 1 || uf > 28) return null
    const spOrMg = uf === 1 || uf === 2
    const digit = (sum: number) => {
      const rest = sum % 11
      if (rest === 10) return 0
      return rest === 0 && spOrMg ? 1 : rest
    }
    const dv1 = digit(weightedSum(d, [2, 3, 4, 5, 6, 7, 8, 9]))
    const dv2 = digit(d[8] * 7 + d[9] * 8 + dv1 * 9)
    return dv1 === d[10] && dv2 === d[11] ? 'numeric' : null
  },
})

export type TITULOValueObject = DocumentVO<'titulo', 'numeric'>
