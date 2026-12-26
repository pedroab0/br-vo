/**
 * @fileoverview create__DOC__Object: the only place that builds a __DOC__ object.
 *
 * It trusts its parameters: whoever calls it has already normalized and validated the value.
 *
 * @module __doc__/factory/helpers/create__DOC__Object
 */

import { __DOC___TYPES, type __DOC__Type } from '../../rules'
import { DOCUMENT_BRAND, type __DOC__, type Valid__DOC__ } from '../../types'
import { applyMask } from '../../utils/applyMask'
import { is__DOC__ } from '../is__DOC__'

/**
 * Builds the frozen, branded Value Object. Values are kept in a closure.
 * Internal: use create__DOC__() or empty__DOC__().
 *
 * @param value - Normalized value
 * @param type - Result of validate__DOC__(), or 'invalid'
 */
export function create__DOC__Object(value: string, type: __DOC__Type): __DOC__ {
  const valid = type !== __DOC___TYPES.INVALID
  const formatted = valid ? applyMask(value) : ''

  const __doc__ = {
    [DOCUMENT_BRAND]: '__doc__',
    kind: '__doc__' as const,
    value,
    type,
    valid,

    getValue() {
      return value
    },

    getFormatted() {
      return formatted
    },

    getType() {
      return type
    },

    isValid(): this is Valid__DOC__ {
      return valid
    },

    isEmpty() {
      return value === ''
    },

    equals(other: __DOC__) {
      return is__DOC__(other) && other.value === value
    },

    toString() {
      return formatted
    },

    toJSON() {
      return value
    },
  }

  // Cast: `valid` is computed from `type`, but TypeScript checks each one on its own.
  return Object.freeze(__doc__) as __DOC__
}
