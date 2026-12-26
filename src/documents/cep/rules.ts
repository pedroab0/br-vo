/**
 * @fileoverview CEP rules: length, mask and format types.
 * The CEP has no check digit: validation is structural and does not prove the
 * CEP exists. This is the only CEP-specific file; the rest of the Value Object
 * is the same for every document.
 *
 * @module cep/rules
 */

/** Length of the normalized value (no mask). */
export const CEP_LENGTH = 8

/** Same as CEP_LENGTH: a shorter CEP is never completed with leading zeros. */
export const CEP_MIN_LENGTH = CEP_LENGTH

/** Display mask: '#' is one character, anything else is a literal. */
export const CEP_MASK = '#####-###'

/** Characters of a complete normalized value. It says nothing about check digits. */
export const CEP_PATTERN = /^\d{8}$/

/** When false, maskInput drops letters while the user types. */
export const CEP_ALPHANUMERIC = false

/** Default validation message (Zod schema). */
export const CEP_MESSAGE = 'CEP inválido'

/** What `getType()` can return. */
export const CEP_TYPES = Object.freeze({
  NUMERIC: 'numeric',
  INVALID: 'invalid',
} as const)

/** One of the values of CEP_TYPES. */
export type CEPType = (typeof CEP_TYPES)[keyof typeof CEP_TYPES]

/**
 * Validates a normalized CEP: 8 digits, not starting with 00 (the first region starts
 * at 01000-000). Repeated digits are accepted, because 44444-444 is a real CEP.
 *
 * @example
 * validateCEP('01310100') // 'numeric'
 */
export function validateCEP(value: string): CEPType {
  return CEP_PATTERN.test(value) && !value.startsWith('00') ? CEP_TYPES.NUMERIC : CEP_TYPES.INVALID
}
