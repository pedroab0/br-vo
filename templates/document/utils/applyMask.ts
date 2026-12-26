/**
 * @fileoverview applyMask: writes characters into the mask of ../rules.
 *
 * Internal: format(), maskInput() and getFormatted() use it. It validates nothing.
 *
 * @module __doc__/utils/applyMask
 */

import { __DOC___MASK } from '../rules'

type Mask = string | ((value: string) => string)

/**
 * Writes normalized characters into the mask: each '#' takes the next
 * character, other symbols are literals. A literal is only written when a
 * character follows it, so partial values never end with a separator.
 *
 * @param chars - Normalized characters (may be partial)
 * @param mask - Leave the default. It is a parameter so its type covers both kinds of
 *   mask: a fixed one or a function that receives the characters
 */
export function applyMask(chars: string, mask: Mask = __DOC___MASK): string {
  const pattern = typeof mask === 'function' ? mask(chars) : mask

  let result = ''
  let next = 0
  for (const slot of pattern) {
    if (next >= chars.length) break
    result += slot === '#' ? chars[next++] : slot
  }
  return result
}
