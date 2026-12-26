/**
 * @fileoverview empty__DOC__: the "no __DOC__ yet" state.
 *
 * It is invalid like a wrong __DOC__; isEmpty() tells them apart. In a database, store it
 * as null: its value is '', which collides in a unique column.
 *
 * @module __doc__/factory/empty__DOC__
 */

import { __DOC___TYPES } from '../rules'
import type { __DOC__ } from '../types'
import { create__DOC__Object } from './helpers/create__DOC__Object'

/**
 * Creates an empty, invalid __DOC__ Value Object.
 *
 * Use it as the default value of forms or state where a __DOC__ instance is
 * required but no value exists yet.
 *
 * @example
 * empty__DOC__().isEmpty() // true
 */
export function empty__DOC__(): __DOC__ {
  return create__DOC__Object('', __DOC___TYPES.INVALID)
}
