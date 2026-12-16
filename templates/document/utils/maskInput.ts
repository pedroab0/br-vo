/**
 * @fileoverview __DOC__ Utility Function: maskInput
 *
 * @module domain/documents/__doc__/utils/maskInput
 */

import { __DOC___ALPHANUMERIC, __DOC___LENGTH } from '../rules'
import { applyMask } from './applyMask'
import { normalize } from './normalize'

/**
 * Applies the mask progressively, for inputs that format while the user types.
 * Characters the document does not accept are dropped and the value is cut at
 * the document length.
 *
 * @example
 * <input value={value} onChange={(e) => setValue(maskInput(e.target.value))} />
 */
export function maskInput(input: string): string {
  const chars = normalize(input)
    .replace(__DOC___ALPHANUMERIC ? /[^A-Z0-9]/g : /\D/g, '')
    .slice(0, __DOC___LENGTH)

  return applyMask(chars)
}
