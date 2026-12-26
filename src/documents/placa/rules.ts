/**
 * @fileoverview Vehicle plate rules: length, mask and format types.
 * Old format (ABC-1234) and Mercosul (ABC1D23). Plates have no check digit:
 * validation is structural. This is the only PLACA-specific file; the rest of
 * the Value Object is the same for every document.
 *
 * @module placa/rules
 */

/** Length of the normalized value (no mask). */
export const PLACA_LENGTH = 7

/** Same as PLACA_LENGTH: a shorter PLACA is never completed with leading zeros. */
export const PLACA_MIN_LENGTH = PLACA_LENGTH

/**
 * Display mask, chosen from the (partial) value: only the old format has a dash,
 * and it can be told apart from the 5th character on (a digit, not a letter).
 */
export const PLACA_MASK = (value: string): string => (/^[A-Z]{3}\d{2}/.test(value) ? '###-####' : '#######')

/** Characters of a complete normalized value. It says nothing about check digits. */
export const PLACA_PATTERN = /^[A-Z]{3}\d[A-Z0-9]\d{2}$/

/** When true, maskInput keeps letters while the user types. */
export const PLACA_ALPHANUMERIC = true

/** Default validation message (Zod schema). */
export const PLACA_MESSAGE = 'Placa inválida'

/** What `getType()` can return. */
export const PLACA_TYPES = Object.freeze({
  OLD: 'old',
  MERCOSUL: 'mercosul',
  INVALID: 'invalid',
} as const)

/** One of the values of PLACA_TYPES. */
export type PLACAType = (typeof PLACA_TYPES)[keyof typeof PLACA_TYPES]

/**
 * Validates a normalized plate (7 characters, uppercase).
 *
 * @example
 * validatePLACA('ABC1234') // 'old'
 * validatePLACA('BRA2E19') // 'mercosul'
 */
export function validatePLACA(value: string): PLACAType {
  if (/^[A-Z]{3}\d{4}$/.test(value)) return PLACA_TYPES.OLD
  if (/^[A-Z]{3}\d[A-Z]\d{2}$/.test(value)) return PLACA_TYPES.MERCOSUL
  return PLACA_TYPES.INVALID
}
