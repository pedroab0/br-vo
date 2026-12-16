/**
 * @fileoverview CNS (Cartão Nacional de Saúde / Cartão SUS) rules: length, mask,
 * format types and check digits.
 * This is the only CNS-specific file; the rest of the Value Object is the same
 * for every document.
 *
 * @module br-vo/cns/rules
 */

/** Length of the normalized value (no mask). */
export const CNS_LENGTH = 15

/** Display mask: '#' is one character, anything else is a literal. */
export const CNS_MASK = '### #### #### ####'

/** When false, maskInput drops letters while the user types. */
export const CNS_ALPHANUMERIC = false

/** Default validation message (Zod schema). */
export const CNS_MESSAGE = 'CNS inválido'

export const CNS_TYPES = {
  DEFINITIVE: 'definitive',
  PROVISIONAL: 'provisional',
  INVALID: 'invalid',
} as const

export type CNSType = (typeof CNS_TYPES)[keyof typeof CNS_TYPES]

/** Weights 15..1, one per digit. */
const WEIGHTS = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]

/**
 * Validates a normalized CNS (15 digits), following the DATASUS rules.
 *
 * - Starting with 7, 8 or 9 (provisional): Σ digit × weight (15..1) must be a multiple of 11.
 * - Starting with 1 or 2 (definitive): the last 4 digits are regenerated from the
 *   first 11 (the PIS): dv = 11 - (Σ × weights 15..5) % 11, 11 → 0; the suffix is
 *   '000' + dv, or '001' + new dv (sum + 2) when dv is 10.
 *
 * @example
 * validateCNS('898001000010009') // 'provisional'
 * validateCNS('123456789010000') // 'definitive'
 */
export function validateCNS(value: string): CNSType {
  if (!/^[12789]\d{14}$/.test(value)) return CNS_TYPES.INVALID

  const digits = Array.from(value, Number)
  const sum = (count: number) => WEIGHTS.slice(0, count).reduce((acc, weight, i) => acc + (digits[i] ?? 0) * weight, 0)

  if (/^[789]/.test(value)) {
    return sum(15) % 11 === 0 ? CNS_TYPES.PROVISIONAL : CNS_TYPES.INVALID
  }

  const pisSum = sum(11)
  const dv = (11 - (pisSum % 11)) % 11
  const expected = dv === 10 ? `001${11 - ((pisSum + 2) % 11)}` : `000${dv}`

  return value.slice(11) === expected ? CNS_TYPES.DEFINITIVE : CNS_TYPES.INVALID
}
