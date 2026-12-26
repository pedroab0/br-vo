/**
 * @fileoverview is__DOC__: asks "is this a __DOC__ object?".
 *
 * An invalid or empty __DOC__ is one too. To ask "is this text a valid __DOC__?", use
 * isValid__DOC__().
 *
 * @module __doc__/factory/is__DOC__
 */

import { DOCUMENT_BRAND, type __DOC__ } from '../types'

/**
 * Type guard: true when the value is a __DOC__ Value Object, with the brand and frozen.
 * A copy, such as { ...value }, is not one: fromUnknown() turns it back into a __DOC__.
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
