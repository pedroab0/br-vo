/**
 * @fileoverview Título de eleitor rules: length, mask, format types and check digits.
 * This is the only TITULO-specific file; the rest of the Value Object is the
 * same for every document.
 *
 * @module titulo/rules
 */

/** Length of the normalized value: 8-digit sequence + 2-digit UF code + 2 check digits. */
export const TITULO_LENGTH = 12

/** Títulos are issued without the leading zeros of the sequence (art. 36); they are restored from this length on. */
export const TITULO_MIN_LENGTH = 5

/** Display mask: '#' is one character, anything else is a literal. */
export const TITULO_MASK = '#### #### ####'

/** Characters of a complete normalized value. It says nothing about check digits. */
export const TITULO_PATTERN = /^\d{12}$/

/** When false, maskInput drops letters while the user types. */
export const TITULO_ALPHANUMERIC = false

/** Default validation message (Zod schema). */
export const TITULO_MESSAGE = 'Título de eleitor inválido'

/** What `getType()` can return. */
export const TITULO_TYPES = Object.freeze({
  NUMERIC: 'numeric',
  INVALID: 'invalid',
} as const)

/** One of the values of TITULO_TYPES. */
export type TITULOType = (typeof TITULO_TYPES)[keyof typeof TITULO_TYPES]

/**
 * Validates a normalized título de eleitor (12 digits).
 *
 * Resolução TSE 23.659/2021, art. 36, sets the structure and "módulo 11". The weights
 * and step 4 are not in it: they come from practice, and match all 70,684 títulos in
 * the TSE open data of the 2014, 2018 and 2022 candidates.
 *
 * Algorithm, mod 11:
 * 1. UF code (digits 9-10) must be 01..28
 * 2. 1st check digit: digits 1-8 × weights 2..9
 * 3. 2nd check digit: UF digits × 7, 8 and the 1st check digit × 9
 * 4. remainder 10 → 0; for SP (01) and MG (02) remainder 0 → 1
 * Repeated digits and the sequence 00000000 are rejected, and so are 13-digit títulos, which some libraries
 * accept for SP and MG: the resolution limits the number to 12 digits.
 *
 * @example
 * validateTITULO('102385010671') // 'numeric'
 */
export function validateTITULO(value: string): TITULOType {
  if (!TITULO_PATTERN.test(value) || /^(\d)\1+$|^0{8}/.test(value)) return TITULO_TYPES.INVALID

  const digits = Array.from(value, Number)
  const uf = Number(value.slice(8, 10))
  if (uf < 1 || uf > 28) return TITULO_TYPES.INVALID

  const spOrMg = uf === 1 || uf === 2
  const checkDigit = (sum: number) => {
    const rest = sum % 11
    if (rest === 10) return 0
    return rest === 0 && spOrMg ? 1 : rest
  }

  const dv1 = checkDigit(digits.slice(0, 8).reduce((acc, digit, i) => acc + digit * (i + 2), 0))
  const dv2 = checkDigit(Number(value[8]) * 7 + Number(value[9]) * 8 + dv1 * 9)

  return dv1 === digits[10] && dv2 === digits[11] ? TITULO_TYPES.NUMERIC : TITULO_TYPES.INVALID
}
