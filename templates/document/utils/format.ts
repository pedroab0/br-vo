/**
 * @fileoverview __DOC__ Utility Function: format
 *
 * @module domain/documents/__doc__/utils/format
 */

import { __DOC___LENGTH } from '../rules'
import { applyMask } from './applyMask'
import { completeZeros } from './completeZeros'
import { normalize } from './normalize'

/**
 * Applies the __DOC__ mask to a complete value (it does not validate).
 *
 * Shorter input is returned unchanged; longer input is truncated.
 *
 * @example
 * format(rawValue) // masked value
 */
export function format(input: string): string {
  if (!input) return ''

  const normalized = completeZeros(normalize(input))
  if (normalized.length < __DOC___LENGTH) return input

  return applyMask(normalized.slice(0, __DOC___LENGTH))
}
