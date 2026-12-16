/**
 * @fileoverview CPF (Cadastro de Pessoas Físicas): 11 digits, two mod-11 check digits.
 * @module br-vo/documents/cpf
 */
import { defineDocument, isRepeated, weightedSum, type DocumentVO } from '../core'

const WEIGHTS = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]

function checkDigit(digits: number[], weights: number[]): number {
  const rest = weightedSum(digits, weights) % 11
  return rest < 2 ? 0 : 11 - rest
}

/**
 * @example
 * CPF.create('529.982.247-25').getFormatted() // '529.982.247-25'
 * CPF.isValid('52998224725') // true
 */
export const CPF = defineDocument({
  kind: 'cpf',
  message: 'CPF inválido',
  length: 11,
  mask: '###.###.###-##',
  validate(value) {
    if (!/^\d{11}$/.test(value) || isRepeated(value)) return null
    const d = Array.from(value, Number)
    const ok = checkDigit(d, WEIGHTS.slice(1)) === d[9] && checkDigit(d, WEIGHTS) === d[10]
    return ok ? 'numeric' : null
  },
})

export type CPFValueObject = DocumentVO<'cpf', 'numeric'>
