/**
 * @fileoverview __DOC__ Zod Validation Schema
 *
 * Validates a raw string and transforms it into the __DOC__ Value Object.
 * Works with zod 3.23+ and 4.
 *
 * @module domain/documents/__doc__/schemas
 */

import { z } from 'zod'
import { __DOC__ } from './index'
import { __DOC___MESSAGE } from './rules'

/**
 * Zod schema that turns the input into a __DOC__ Value Object.
 *
 * It validates first (cheap) and only then creates the Value Object.
 *
 * @param message - Error message when invalid (default: __DOC___MESSAGE)
 * @param notRequired - When true, '', null and undefined become `__DOC__.empty()` instead of failing
 *
 * @example
 * const schema = z.object({ __doc__: __doc__TransformSchema() })
 * schema.parse({ __doc__: rawValue }).__doc__.getFormatted()
 */
export function __doc__TransformSchema(message: string = __DOC___MESSAGE, notRequired: boolean = false) {
  const orEmpty = (val: unknown) => (val === null || val === undefined ? '' : val)

  if (notRequired) {
    return z
      .preprocess((val) => String(orEmpty(val)), z.string())
      .refine((val) => val === '' || __DOC__.isValid(val), { message })
      .transform((val) => (val === '' ? __DOC__.empty() : __DOC__.create(val)))
  }

  return z
    .preprocess(orEmpty, z.string().min(1, 'Campo obrigatório'))
    .refine((val) => __DOC__.isValid(val), { message })
    .transform((val) => __DOC__.create(val))
}
