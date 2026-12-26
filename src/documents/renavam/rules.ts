/**
 * @fileoverview RENAVAM rules: length, mask, format types and check digit.
 * This is the only RENAVAM-specific file; the rest of the Value Object is the
 * same for every document.
 *
 * @module renavam/rules
 */

/** Length of the normalized value (no mask). */
export const RENAVAM_LENGTH = 11

/** RENAVAMs issued before April 2013 have 9 digits; missing leading zeros are restored from this length on. */
export const RENAVAM_MIN_LENGTH = 9

/** Display mask: '#' is one character. RENAVAM has no separators. */
export const RENAVAM_MASK = '###########'

/** Characters of a complete normalized value. It says nothing about check digits. */
export const RENAVAM_PATTERN = /^\d{11}$/

/** When false, maskInput drops letters while the user types. */
export const RENAVAM_ALPHANUMERIC = false

/** Default validation message (Zod schema). */
export const RENAVAM_MESSAGE = 'RENAVAM inválido'

/** What `getType()` can return. */
export const RENAVAM_TYPES = Object.freeze({
  NUMERIC: 'numeric',
  INVALID: 'invalid',
} as const)

/** One of the values of RENAVAM_TYPES. */
export type RENAVAMType = (typeof RENAVAM_TYPES)[keyof typeof RENAVAM_TYPES]

const WEIGHTS = [3, 2, 9, 8, 7, 6, 5, 4, 3, 2]

/**
 * Validates a normalized RENAVAM (11 digits).
 *
 * Algorithm (Portaria DENATRAN 27/2013), mod 11:
 * 1. digits 1-10 × weights 3,2,9,8,7,6,5,4,3,2
 * 2. check digit = (sum × 10) % 11; 10 → 0
 * Repeated sequences are rejected.
 *
 * @example
 * validateRENAVAM('63977168580') // 'numeric'
 */
export function validateRENAVAM(value: string): RENAVAMType {
  if (!RENAVAM_PATTERN.test(value) || /^(\d)\1+$/.test(value)) return RENAVAM_TYPES.INVALID

  const digits = Array.from(value, Number)
  const sum = WEIGHTS.reduce((acc, weight, i) => acc + (digits[i] ?? 0) * weight, 0)
  const checkDigit = ((sum * 10) % 11) % 10

  return checkDigit === digits[10] ? RENAVAM_TYPES.NUMERIC : RENAVAM_TYPES.INVALID
}
