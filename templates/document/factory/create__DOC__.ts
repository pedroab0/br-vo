/**
 * @fileoverview create__DOC__: turns text into a __DOC__.
 *
 * It normalizes the text, validates it with ../rules and builds the object.
 * fromUnknown() and the Zod schema end here too, so every __DOC__ passes the same checks.
 *
 * @module __doc__/factory/create__DOC__
 */

import { __DOC___LENGTH, __DOC___TYPES, validate__DOC__ } from '../rules'
import type { __DOC__ } from '../types'
import { normalize } from '../utils'
import { completeZeros } from '../utils/completeZeros'
import { empty__DOC__ } from './empty__DOC__'
import { create__DOC__Object } from './helpers/create__DOC__Object'

/**
 * Creates a __DOC__ Value Object from raw input, with or without mask.
 *
 * Invalid input still returns a Value Object, with `isValid() === false`
 * and type 'invalid', so a form can hold a value that is not complete yet.
 *
 * @param input - Raw string (formatted or not)
 * @returns Immutable __DOC__ Value Object
 */
export function create__DOC__(input: string): __DOC__ {
  if (!input) return empty__DOC__()

  const normalized = completeZeros(normalize(input))
  const type =
    normalized.length === __DOC___LENGTH ? validate__DOC__(normalized) : __DOC___TYPES.INVALID

  return create__DOC__Object(normalized, type)
}
