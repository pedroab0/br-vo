/**
 * @fileoverview CNPJ rules: length, mask, format types and check digit.
 * Supports the numeric CNPJ and the alphanumeric one (IN RFB 2.229/2024).
 * This is the only CNPJ-specific file; the rest of the Value Object is the same
 * for every document.
 *
 * @module cnpj/rules
 */

/** Length of the normalized value (no mask). */
export const CNPJ_LENGTH = 14

/** Same as CNPJ_LENGTH: a shorter CNPJ is never completed with leading zeros. */
export const CNPJ_MIN_LENGTH = CNPJ_LENGTH

/** Display mask: '#' is one character, anything else is a literal. */
export const CNPJ_MASK = '##.###.###/####-##'

/** Characters of a complete normalized value. It says nothing about check digits. */
export const CNPJ_PATTERN = /^[A-Z0-9]{12}\d{2}$/

/** When true, maskInput keeps letters while the user types. */
export const CNPJ_ALPHANUMERIC = true

/** Default validation message (Zod schema). */
export const CNPJ_MESSAGE = 'CNPJ inválido'

/** What `getType()` can return. */
export const CNPJ_TYPES = Object.freeze({
  NUMERIC: 'numeric',
  ALPHANUMERIC: 'alphanumeric',
  INVALID: 'invalid',
} as const)

/** One of the values of CNPJ_TYPES. */
export type CNPJType = (typeof CNPJ_TYPES)[keyof typeof CNPJ_TYPES]

/** Weights of the 2nd check digit; the 1st uses the same list without the first item. */
const WEIGHTS = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]

/**
 * Validates a normalized CNPJ (12 base characters + 2 numeric check digits).
 *
 * Algorithm (Receita Federal), mod 11:
 * 1. Each character counts as its ASCII code minus 48: digits keep their
 *    value and 'A' = 17 ... 'Z' = 42 (alphanumeric CNPJ)
 * 2. 1st check digit: characters 1-12 × weights 5,4,3,2,9,8,7,6,5,4,3,2
 * 3. 2nd check digit: characters 1-13 × weights 6,5,4,3,2,9,8,7,6,5,4,3,2
 * 4. remainder < 2 → 0, otherwise 11 - remainder
 * Repeated sequences are rejected.
 *
 * @example
 * validateCNPJ('11222333000181') // 'numeric'
 * validateCNPJ('12ABC34501DE35') // 'alphanumeric'
 */
export function validateCNPJ(value: string): CNPJType {
  if (!CNPJ_PATTERN.test(value) || /^(.)\1+$/.test(value)) return CNPJ_TYPES.INVALID

  const values = Array.from(value, (char) => char.charCodeAt(0) - 48)
  const checkDigit = (weights: number[]) => {
    const rest = weights.reduce((acc, weight, i) => acc + (values[i] ?? 0) * weight, 0) % 11
    return rest < 2 ? 0 : 11 - rest
  }

  if (checkDigit(WEIGHTS.slice(1)) !== values[12] || checkDigit(WEIGHTS) !== values[13]) {
    return CNPJ_TYPES.INVALID
  }
  return /^\d+$/.test(value) ? CNPJ_TYPES.NUMERIC : CNPJ_TYPES.ALPHANUMERIC
}
