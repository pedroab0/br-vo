/**
 * @fileoverview CNPJ (Cadastro Nacional da Pessoa Jurídica): 12 base characters
 * plus 2 numeric check digits. Supports the numeric format and the alphanumeric
 * one (IN RFB 2.229/2024): each character counts as its ASCII code minus 48,
 * so digits keep their value and 'A' = 17 ... 'Z' = 42; the mod-11 rule is the same.
 * @module br-vo/documents/cnpj
 */
import { defineDocument, isRepeated, weightedSum, type DocumentVO } from '../core'

const WEIGHTS = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]

function checkDigit(values: number[], weights: number[]): number {
  const rest = weightedSum(values, weights) % 11
  return rest < 2 ? 0 : 11 - rest
}

/**
 * @example
 * CNPJ.create('11.222.333/0001-81').getType() // 'numeric'
 * CNPJ.create('12.ABC.345/01DE-35').getType() // 'alphanumeric'
 */
export const CNPJ = defineDocument({
  kind: 'cnpj',
  message: 'CNPJ inválido',
  length: 14,
  mask: '##.###.###/####-##',
  alphanumeric: true,
  validate(value) {
    if (!/^[A-Z0-9]{12}\d{2}$/.test(value) || isRepeated(value)) return null
    const v = Array.from(value, (c) => c.charCodeAt(0) - 48)
    const ok = checkDigit(v, WEIGHTS.slice(1)) === v[12] && checkDigit(v, WEIGHTS) === v[13]
    if (!ok) return null
    return /^\d+$/.test(value) ? 'numeric' : 'alphanumeric'
  },
})

export type CNPJValueObject = DocumentVO<'cnpj', 'numeric' | 'alphanumeric'>
