/**
 * @fileoverview __DOC__ Factory Function: is__DOC__
 *
 * @module domain/documents/__doc__/factory/is__DOC__
 */

import { DOCUMENT_BRAND, type __DOC__ } from '../types'

/**
 * Type guard: true when the value is a __DOC__ Value Object (checks the brand).
 *
 * @example
 * if (is__DOC__(value)) value.getFormatted()
 */
export function is__DOC__(value: unknown): value is __DOC__ {
  return (
    value !== null &&
    typeof value === 'object' &&
    // Frozen, with a brand of its own: a copy or an object that inherits from a Value Object can be changed.
    Object.isFrozen(value) &&
    Object.getOwnPropertyDescriptor(value, DOCUMENT_BRAND)?.value === '__doc__'
  )
}
