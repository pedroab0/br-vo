/**
 * @fileoverview __DOC__ Zod Validation Schema
 *
 * Validates a raw string and transforms it into the __DOC__ Value Object.
 * Works with zod 3.23.8+ and 4.
 *
 * @module domain/documents/__doc__/schemas
 */

import { z } from 'zod'
import { schemaInput } from './factory/helpers/unwrap'
import { __DOC__ } from './index'
import { __DOC___MESSAGE } from './rules'
import type { __DOC__ as __DOC__ValueObject, Valid__DOC__ } from './types'

/**
 * Zod schema that turns a string, or an existing __DOC__ (e.g. a form default),
 * into a __DOC__ Value Object.
 *
 * A required schema outputs Valid__DOC__; an optional one may output an empty __DOC__.
 *
 * @param options.message - Error message when invalid (default: __DOC___MESSAGE)
 * @param options.requiredMessage - Error message when a required field is blank
 * @param options.required - When false, blank input ('', spaces, an unfilled mask,
 *   null, undefined) becomes `__DOC__.empty()` instead of failing
 *
 * @example
 * const schema = z.object({ __doc__: __doc__TransformSchema() })
 * schema.parse({ __doc__: rawValue }).__doc__.getFormatted()
 */
export function __doc__TransformSchema<Required extends boolean = true>({
  message = __DOC___MESSAGE,
  requiredMessage = 'Campo obrigatório',
  required,
}: { message?: string; requiredMessage?: string; required?: Required } = {}) {
  type Output = Required extends true ? Valid__DOC__ : __DOC__ValueObject

  return z
    .preprocess((input) => schemaInput(input), z.string({ message }))
    .superRefine((raw, ctx) => {
      const blank = __DOC__.normalize(raw) === ''
      if (blank && required !== false) ctx.addIssue({ code: 'custom', message: requiredMessage })
      if (!blank && !__DOC__.isValid(raw)) ctx.addIssue({ code: 'custom', message })
    })
    .transform((raw) => __DOC__.create(raw) as Output)
}
