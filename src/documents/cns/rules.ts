/**
 * @fileoverview CNS (Cartão Nacional de Saúde / Cartão SUS) rules: length, mask,
 * format types and check digits.
 * This is the only CNS-specific file; the rest of the Value Object is the same
 * for every document.
 *
 * @module cns/rules
 */

/** Length of the normalized value (no mask). */
export const CNS_LENGTH = 15

/** Same as CNS_LENGTH: a shorter CNS is never completed with leading zeros. */
export const CNS_MIN_LENGTH = CNS_LENGTH

/** Display mask: '#' is one character, anything else is a literal. */
export const CNS_MASK = '### #### #### ####'

/** Characters of a complete normalized value. It says nothing about check digits. */
export const CNS_PATTERN = /^\d{15}$/

/** When false, maskInput drops letters while the user types. */
export const CNS_ALPHANUMERIC = false

/** Default validation message (Zod schema). */
export const CNS_MESSAGE = 'CNS inválido'

/** What `getType()` can return. */
export const CNS_TYPES = Object.freeze({
  DEFINITIVE: 'definitive',
  PROVISIONAL: 'provisional',
  INVALID: 'invalid',
} as const)

/** One of the values of CNS_TYPES. */
export type CNSType = (typeof CNS_TYPES)[keyof typeof CNS_TYPES]

/** Weights 15..1, one per digit. */
const WEIGHTS = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]

/**
 * Validates a normalized CNS (15 digits) like the ANS does (SIB-XML algorithms).
 *
 * Σ digit × weight (15..1) must be a multiple of 11, and the number is not all zeros.
 * Starting with 1, 2 or 7 it is 'definitive', otherwise 'provisional'. DATASUS groups 7
 * with the provisional numbers, but the ANS calls every number starting with 7 definitive.
 *
 * The ANS also tries the DATASUS formula for definitive numbers (first 11 digits
 * + '000' or '001' + check digit). It is not repeated here: every number that
 * passes it also passes the sum above.
 *
 * @example
 * validateCNS('123456789010000') // 'definitive'
 * validateCNS('898001000010009') // 'provisional'
 */
export function validateCNS(value: string): CNSType {
  if (!CNS_PATTERN.test(value) || /^0+$/.test(value)) return CNS_TYPES.INVALID

  const digits = Array.from(value, Number)
  const sum = WEIGHTS.reduce((acc, weight, i) => acc + (digits[i] ?? 0) * weight, 0)
  if (sum % 11 !== 0) return CNS_TYPES.INVALID

  return /^[127]/.test(value) ? CNS_TYPES.DEFINITIVE : CNS_TYPES.PROVISIONAL
}
