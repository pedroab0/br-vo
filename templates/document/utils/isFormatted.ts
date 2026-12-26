/**
 * @fileoverview isFormatted: asks "does this text already have the mask?".
 *
 * It compares the text with the result of format(), so the mask is written only in ../rules.
 *
 * @module __doc__/utils/isFormatted
 */

import { __DOC___PATTERN } from '../rules'
import { format } from './format'
import { normalize } from './normalize'

/**
 * True when the string is a complete value with the mask already applied.
 * Checks the layout only, not the check digits. Letter case is ignored.
 */
export function isFormatted(input: string): boolean {
  if (typeof input !== 'string' || !__DOC___PATTERN.test(normalize(input))) return false

  return format(input) === input.toUpperCase()
}
