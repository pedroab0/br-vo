/**
 * @fileoverview CNH rules (número de registro): length, mask, format types and check digit.
 * This is the only CNH-specific file; the rest of the Value Object is the same
 * for every document.
 *
 * @module cnh/rules
 */

/** Length of the normalized value (no mask). */
export const CNH_LENGTH = 11

/** Same as CNH_LENGTH: a shorter CNH is never completed with leading zeros. */
export const CNH_MIN_LENGTH = CNH_LENGTH

/** Display mask: '#' is one character. The CNH has no separators. */
export const CNH_MASK = '###########'

/** Characters of a complete normalized value. It says nothing about check digits. */
export const CNH_PATTERN = /^\d{11}$/

/** When false, maskInput drops letters while the user types. */
export const CNH_ALPHANUMERIC = false

/** Default validation message (Zod schema). */
export const CNH_MESSAGE = 'CNH inválida'

/** What `getType()` can return. */
export const CNH_TYPES = Object.freeze({
  NUMERIC: 'numeric',
  INVALID: 'invalid',
} as const)

/** One of the values of CNH_TYPES. */
export type CNHType = (typeof CNH_TYPES)[keyof typeof CNH_TYPES]

/**
 * Validates a normalized CNH (11 digits).
 *
 * Algorithm in common use, mod 11 (no official text that describes it was found):
 * 1. 1st check digit: digits 1-9 × weights 9..1; remainder ≥ 10 → 0 and
 *    the 2nd digit gets a discount of 2
 * 2. 2nd check digit: digits 1-9 × weights 1..9, remainder minus the discount
 *    (+11 when negative); ≥ 10 → 0
 * Repeated sequences are rejected.
 *
 * @example
 * validateCNH('02650306461') // 'numeric'
 */
export function validateCNH(value: string): CNHType {
  if (!CNH_PATTERN.test(value) || /^(\d)\1+$/.test(value)) return CNH_TYPES.INVALID

  const digits = Array.from(value, Number)
  const sum = (weight: (i: number) => number) =>
    digits.slice(0, 9).reduce((acc, digit, i) => acc + digit * weight(i), 0)

  let dv1 = sum((i) => 9 - i) % 11
  let discount = 0
  if (dv1 >= 10) {
    dv1 = 0
    discount = 2
  }

  let dv2 = (sum((i) => i + 1) % 11) - discount
  if (dv2 < 0) dv2 += 11
  if (dv2 >= 10) dv2 = 0

  return dv1 === digits[9] && dv2 === digits[10] ? CNH_TYPES.NUMERIC : CNH_TYPES.INVALID
}
