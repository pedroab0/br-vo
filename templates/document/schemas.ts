/**
 * @fileoverview __DOC__ Zod Validation Schema
 *
 * Validates a raw string and transforms it into the __DOC__ Value Object.
 * Works with zod 3.23+ and 4.
 *
 * @module domain/documents/__doc__/schemas
 */

import { z } from 'zod'
import { isDocument, unwrap } from './factory/helpers/unwrap'
import { __DOC__ } from './index'
import { __DOC___MESSAGE } from './rules'
import type { __DOC__ as __DOC__ValueObject, Valid__DOC__ } from './types'

/**
 * Zod schema that turns a string, or an existing __DOC__ (e.g. a form default),
 * into a __DOC__ Value Object.
 *
 * A required schema outputs Valid__DOC__; an optional one may output an empty __DOC__.
 *
 * @param message - Error message when invalid (default: __DOC___MESSAGE)
 * @param notRequired - When true, blank input ('', spaces, an unfilled mask, null,
 *   undefined) becomes `__DOC__.empty()` instead of failing
 *
 * @example
 * const schema = z.object({ __doc__: __doc__TransformSchema() })
 * schema.parse({ __doc__: rawValue }).__doc__.getFormatted()
 */
export function __doc__TransformSchema<NotRequired extends boolean = false>(
  message: string = __DOC___MESSAGE,
  notRequired?: NotRequired
) {
  type Output = NotRequired extends false ? Valid__DOC__ : __DOC__ValueObject

  return z
    // Another document's Value Object is left as is, so z.string() rejects it.
    .preprocess((input) => (isDocument(input) && !__DOC__.is(input) ? input : (unwrap(input) ?? '')), z.string())
    .superRefine((raw, ctx) => {
      const blank = __DOC__.normalize(raw) === ''
      if (blank && !notRequired) ctx.addIssue({ code: 'custom', message: 'Campo obrigatório' })
      if (!blank && !__DOC__.isValid(raw)) ctx.addIssue({ code: 'custom', message })
    })
    .transform((raw) => __DOC__.create(raw) as Output)
}
