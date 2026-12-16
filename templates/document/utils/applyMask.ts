/**
 * @fileoverview __DOC__ Utility Helper: applyMask
 *
 * @module domain/documents/__doc__/utils/applyMask
 */

import { __DOC___MASK } from '../rules'

type Mask = string | ((value: string) => string)

/**
 * Writes normalized characters into the mask: each '#' takes the next
 * character, other symbols are literals. A literal is only written when a
 * character follows it, so partial values never end with a separator.
 *
 * @param chars - Normalized characters (may be partial)
 * @param mask - Defaults to __DOC___MASK; a function receives the characters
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
