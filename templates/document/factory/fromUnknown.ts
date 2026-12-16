/**
 * @fileoverview __DOC__ Factory Function: fromUnknown
 *
 * @module domain/documents/__doc__/factory/fromUnknown
 */

import type { __DOC__ } from '../types'
import { create__DOC__ } from './create__DOC__'
import { is__DOC__ } from './is__DOC__'

/**
 * Converts an unknown value into a __DOC__ Value Object.
 *
 * Returns the same object when it already is a __DOC__; strings, numbers,
 * null and undefined go through create__DOC__(). Use it to deserialize data
 * from localStorage, APIs or any source whose type is uncertain.
 *
 * @example
 * const data = { ...parsed, __doc__: fromUnknown(parsed.__doc__) }
 */
export function fromUnknown(value: unknown): __DOC__ {
  if (is__DOC__(value)) return value

  return create__DOC__(String(value ?? ''))
}
