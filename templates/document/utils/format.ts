/**
 * @fileoverview format: masks text to show it.
 *
 * Unlike getFormatted(), which gives '' for an invalid __DOC__, it does not validate and
 * returns text it cannot mask as it came. For a field being typed, use maskInput().
 *
 * @module __doc__/utils/format
 */

import { __DOC___LENGTH, __DOC___PATTERN } from '../rules'
import { applyMask } from './applyMask'
import { completeZeros } from './completeZeros'
import { normalize } from './normalize'

/**
 * Applies the __DOC__ mask to a complete value (it does not check the digits).
 *
 * Input that is incomplete, or has characters a __DOC__ does not have, is returned
 * unchanged; longer input is truncated.
 *
 * @example
 * format(rawValue) // masked value
 */
export function format(input: string): string {
  const text = String(input ?? '')
  const normalized = completeZeros(normalize(text)).slice(0, __DOC___LENGTH)
  if (__DOC___PATTERN.test(normalized)) return applyMask(normalized)

  return text.trim() && text
}
