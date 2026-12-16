/**
 * @fileoverview __DOC__ Utility Function: normalize
 *
 * @module domain/documents/__doc__/utils/normalize
 */

/**
 * Removes the mask and anything that is not a letter or digit, and uppercases.
 *
 * Use it before comparing, storing or sending values to an API.
 *
 * @example
 * normalize(' ab-12.3 ') // 'AB123'
 */
export function normalize(input: string): string {
  if (!input) return ''

  return String(input).replace(/[^A-Za-z0-9]/g, '').toUpperCase()
}
