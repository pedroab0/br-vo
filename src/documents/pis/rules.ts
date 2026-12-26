/**
 * @fileoverview PIS/PASEP/NIT/NIS rules: length, mask, format types and check digit.
 * This is the only PIS-specific file; the rest of the Value Object is the same
 * for every document.
 *
 * @module pis/rules
 */

/** Length of the normalized value (no mask). */
export const PIS_LENGTH = 11

/** Same as PIS_LENGTH: a shorter PIS is never completed with leading zeros. */
export const PIS_MIN_LENGTH = PIS_LENGTH

/** Display mask: '#' is one character, anything else is a literal. */
export const PIS_MASK = '###.#####.##-#'

/** Characters of a complete normalized value. It says nothing about check digits. */
export const PIS_PATTERN = /^\d{11}$/

/** When false, maskInput drops letters while the user types. */
export const PIS_ALPHANUMERIC = false

/** Default validation message (Zod schema). */
export const PIS_MESSAGE = 'PIS/PASEP inválido'

/** What `getType()` can return. */
export const PIS_TYPES = Object.freeze({
  NUMERIC: 'numeric',
  INVALID: 'invalid',
} as const)

/** One of the values of PIS_TYPES. */
export type PISType = (typeof PIS_TYPES)[keyof typeof PIS_TYPES]

const WEIGHTS = [3, 2, 9, 8, 7, 6, 5, 4, 3, 2]

/**
 * Validates a normalized PIS/PASEP/NIT/NIS (11 digits).
 *
 * Algorithm (as published by the ANS, SIB-XML algorithms), mod 11:
 * 1. digits 1-10 × weights 3,2,9,8,7,6,5,4,3,2
 * 2. remainder < 2 → 0, otherwise 11 - remainder
 * Repeated sequences are rejected.
 *
 * @example
 * validatePIS('12056412545') // 'numeric'
 */
export function validatePIS(value: string): PISType {
  if (!PIS_PATTERN.test(value) || /^(\d)\1+$/.test(value)) return PIS_TYPES.INVALID

  const digits = Array.from(value, Number)
  const rest = WEIGHTS.reduce((acc, weight, i) => acc + (digits[i] ?? 0) * weight, 0) % 11
  const checkDigit = rest < 2 ? 0 : 11 - rest

  return checkDigit === digits[10] ? PIS_TYPES.NUMERIC : PIS_TYPES.INVALID
}
