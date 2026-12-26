/**
 * @fileoverview __DOC__ Utility Function: isFormatted
 *
 * @module domain/documents/__doc__/utils/isFormatted
 */

import { __DOC___ALPHANUMERIC, __DOC___LENGTH } from '../rules'
import { format } from './format'
import { normalize } from './normalize'

/**
 * True when the string is a complete value with the mask already applied.
 * Checks the layout only, not the check digits. Letter case is ignored.
 */
export function isFormatted(input: string): boolean {
  const normalized = normalize(input)
  if (normalized.length !== __DOC___LENGTH) return false
  if (!__DOC___ALPHANUMERIC && /\D/.test(normalized)) return false

  return format(input) === String(input).toUpperCase()
}
