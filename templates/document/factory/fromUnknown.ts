/**
 * @fileoverview __DOC__ Factory Function: fromUnknown
 *
 * @module domain/documents/__doc__/factory/fromUnknown
 */

import type { __DOC__ } from '../types'
import { create__DOC__ } from './create__DOC__'
import { empty__DOC__ } from './empty__DOC__'
import { unwrap } from './helpers/unwrap'
import { is__DOC__ } from './is__DOC__'

/**
 * Converts an unknown value into a __DOC__ Value Object.
 *
 * Returns the same object when it already is a __DOC__. Strings, non-negative whole
 * numbers and copies of a __DOC__ go through create__DOC__(); anything else, such as
 * another document, becomes empty__DOC__(). Use it to deserialize data from localStorage, APIs or any
 * source whose type is uncertain.
 *
 * @example
 * const data = { ...parsed, __doc__: fromUnknown(parsed.__doc__) }
 */
export function fromUnknown(value: unknown): __DOC__ {
  try {
    if (is__DOC__(value)) return value

    const raw = unwrap(value)
    const isInteger =
      (typeof raw === 'number' || typeof raw === 'bigint') && /^\d+$/.test(String(raw))

    return typeof raw === 'string' || isInteger ? create__DOC__(String(raw)) : empty__DOC__()
  } catch {
    // A getter or Proxy that throws is junk too.
    return empty__DOC__()
  }
}
