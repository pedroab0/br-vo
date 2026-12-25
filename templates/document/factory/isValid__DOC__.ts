/**
 * @fileoverview __DOC__ Factory Function: isValid__DOC__
 *
 * @module domain/documents/__doc__/factory/isValid__DOC__
 */

import { __DOC___LENGTH, __DOC___TYPES, validate__DOC__ } from '../rules'
import { normalize } from '../utils'
import { completeZeros } from '../utils/completeZeros'

/**
 * Validates a raw string without creating a Value Object.
 *
 * Use it when only the boolean matters (conditions, batch filtering).
 *
 * @example
 * list.filter(isValid__DOC__)
 */
export function isValid__DOC__(input: string): boolean {
  const normalized = completeZeros(normalize(input))

  return normalized.length === __DOC___LENGTH && validate__DOC__(normalized) !== __DOC___TYPES.INVALID
}
