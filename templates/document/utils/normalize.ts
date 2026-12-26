/**
 * @fileoverview normalize: removes the mask.
 *
 * It is the first step of every function that receives text. It does not validate.
 *
 * @module __doc__/utils/normalize
 */

/**
 * Removes the mask and anything that is not a letter or digit, and uppercases.
 * Accented letters stay as they are: they make the value invalid, while a symbol
 * is ignored.
 *
 * It does not restore missing leading zeros. To compare, store or send a __DOC__, use
 * create__DOC__(input).value, which does it for the documents that need it.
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
