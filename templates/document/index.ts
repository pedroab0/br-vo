/**
 * @fileoverview __DOC__ Value Object module.
 *
 * Immutable, self-validating Value Object built with factory functions and
 * closures instead of classes. Document rules live in ./rules.
 *
 * @example
 * import { __DOC__ } from "./__doc__" // or the alias of your project
 *
 * const __doc__ = __DOC__.create(rawInput)
 * if (__doc__.isValid()) console.log(__doc__.getFormatted())
 *
 * @module __doc__
 */

import { create__DOC__, empty__DOC__, fromUnknown, is__DOC__, isValid__DOC__ } from './factory'
import { format, isFormatted, maskInput, normalize } from './utils'

/**
 * __DOC__ namespace: factories, validation and string utilities in one place.
 */
export const __DOC__ = Object.freeze({
  /** Creates a __DOC__ from text, with or without mask. Never throws: check `isValid()`. */
  create: create__DOC__,
  /** Strings, non-negative whole numbers and __DOC__ objects; anything else becomes empty(). */
  fromUnknown,
  /** An empty, invalid __DOC__, e.g. for the default value of a form. */
  empty: empty__DOC__,
  /** True for a __DOC__ object, even an invalid one. A copy, such as `{ ...value }`, is not one. */
  is: is__DOC__,
  /** Validates text without creating a __DOC__. Symbols are ignored: store `create(input).value`, not the input. */
  isValid: isValid__DOC__,

  /** Masks a complete value, without validating it. Text that cannot be masked is returned as it came. */
  format,
  /** True when the text is a complete value that already has the mask. Does not check the digits. */
  isFormatted,
  /** Masks text while the user types, even if incomplete. Use it in onChange handlers. */
  maskInput,
  /** Removes the mask and uppercases. To compare or store a __DOC__, use `create(input).value`. */
  normalize,
})

export { __DOC___TYPES } from './rules'
export type { __DOC__Type } from './rules'
export type { __DOC__ as __DOC__ValueObject, Valid__DOC__ } from './types'
