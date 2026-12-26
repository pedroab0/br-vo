/**
 * @fileoverview __DOC__ Value Object module.
 *
 * Immutable, self-validating Value Object built with factory functions and
 * closures instead of classes. Document rules live in ./rules.
 *
 * @example
 * import { __DOC__ } from "@/domain/documents/__doc__"
 *
 * const __doc__ = __DOC__.create(rawInput)
 * if (__doc__.isValid()) console.log(__doc__.getFormatted())
 *
 * @module domain/documents/__doc__
 */

import { create__DOC__, empty__DOC__, fromUnknown, is__DOC__, isValid__DOC__ } from './factory'
import { format, isFormatted, maskInput, normalize } from './utils'

/**
 * __DOC__ namespace: factories, validation and string utilities in one place.
 */
export const __DOC__ = Object.freeze({
  create: create__DOC__,
  fromUnknown,
  empty: empty__DOC__,
  is: is__DOC__,
  isValid: isValid__DOC__,

  format,
  isFormatted,
  maskInput,
  normalize,
})

export { __DOC___TYPES } from './rules'
export type { __DOC__Type } from './rules'
export { __DOC___BRAND } from './types'
export type { __DOC__ as __DOC__ValueObject, Valid__DOC__ } from './types'
