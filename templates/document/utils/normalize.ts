/**
 * @fileoverview __DOC__ Utility Function: normalize
 *
 * @module domain/documents/__doc__/utils/normalize
 */

/**
 * Removes the mask and anything that is not a letter or digit, and uppercases.
 * Accented letters stay as they are: they make the value invalid, while a symbol
 * is ignored.
 *
 * Use it before comparing, storing or sending values to an API.
 *
 * @example
 * normalize(' ab-12.3 ') // 'AB123'
 */
export function normalize(input: string): string {
  if (!input) return ''

  return String(input)
    .replace(/[^\p{L}\p{N}]/gu, '')
    .replace(/[a-z]+/g, (letters) => letters.toUpperCase())
}
