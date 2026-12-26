/**
 * @fileoverview completeZeros: gives back the leading zeros that a number lost.
 *
 * Internal. It does nothing when __DOC___MIN_LENGTH equals __DOC___LENGTH in ../rules, which
 * is how a document says that a short value is a mistake.
 *
 * @module __doc__/utils/completeZeros
 */

import { __DOC___LENGTH, __DOC___MIN_LENGTH, __DOC___TYPES, validate__DOC__ } from '../rules'

/**
 * Restores missing leading zeros, only when that gives a valid __DOC__. Any
 * other value is returned unchanged. __DOC___MIN_LENGTH sets how short it can be.
 */
export function completeZeros(value: string): string {
  if (value.length < __DOC___MIN_LENGTH || value.length >= __DOC___LENGTH) return value

  const completed = value.padStart(__DOC___LENGTH, '0')
  return validate__DOC__(completed) === __DOC___TYPES.INVALID ? value : completed
}
