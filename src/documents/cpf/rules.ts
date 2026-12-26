/**
 * @fileoverview CPF rules: length, mask, format types and check digit.
 * This is the only CPF-specific file; the rest of the Value Object is the same
 * for every document.
 *
 * @module cpf/rules
 */

/** Length of the normalized value (no mask). */
export const CPF_LENGTH = 11

/** Same as CPF_LENGTH: a shorter CPF is never completed with leading zeros. */
export const CPF_MIN_LENGTH = CPF_LENGTH

/** Display mask: '#' is one character, anything else is a literal. */
export const CPF_MASK = '###.###.###-##'

/** Characters of a complete normalized value. It says nothing about check digits. */
export const CPF_PATTERN = /^\d{11}$/

/** When false, maskInput drops letters while the user types. */
export const CPF_ALPHANUMERIC = false

/** Default validation message (Zod schema). */
export const CPF_MESSAGE = 'CPF inválido'

/** What `getType()` can return. */
export const CPF_TYPES = Object.freeze({
  NUMERIC: 'numeric',
  INVALID: 'invalid',
} as const)

/** One of the values of CPF_TYPES. */
export type CPFType = (typeof CPF_TYPES)[keyof typeof CPF_TYPES]

/**
 * Validates a normalized CPF (11 digits, no mask).
 *
 * Algorithm (Receita Federal), mod 11:
 * 1. 1st check digit: digits 1-9 × weights 10..2
 * 2. 2nd check digit: digits 1-10 × weights 11..2
 * 3. remainder < 2 → 0, otherwise 11 - remainder
 * Repeated sequences (000.000.000-00, 111...) are rejected.
 *
 * @example
 * validateCPF('52998224725') // 'numeric'
 * validateCPF('52998224724') // 'invalid'
 */
export function validateCPF(value: string): CPFType {
  if (!CPF_PATTERN.test(value) || /^(\d)\1+$/.test(value)) return CPF_TYPES.INVALID

  const digits = Array.from(value, Number)
  const checkDigit = (count: number) => {
    const sum = digits.slice(0, count).reduce((acc, digit, i) => acc + digit * (count + 1 - i), 0)
    const rest = sum % 11
    return rest < 2 ? 0 : 11 - rest
  }

  const valid = checkDigit(9) === digits[9] && checkDigit(10) === digits[10]
  return valid ? CPF_TYPES.NUMERIC : CPF_TYPES.INVALID
}
