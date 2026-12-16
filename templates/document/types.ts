/**
 * @fileoverview __DOC__ Value Object type and brand.
 *
 * @module domain/documents/__doc__/types
 */

import type { __DOC__Type } from './rules'

/**
 * Branded type symbol for runtime __DOC__ identification.
 *
 * Uses Symbol.for() for cross-realm safety (works across iframes/modules).
 * Enables the type guard `is__DOC__()` to tell __DOC__ objects from plain objects.
 */
export const __DOC___BRAND = Symbol.for('@br-vo/__doc__')

/**
 * __DOC__ Value Object.
 *
 * Immutable object with validation state and utility methods.
 * Created via `__DOC__.create()`.
 */
export type __DOC__ = {
  readonly [__DOC___BRAND]: true
  /** Normalized value: no mask, uppercase. */
  readonly value: string
  readonly type: __DOC__Type
  readonly valid: boolean
  getValue(): string
  /** Masked value, or '' when invalid. */
  getFormatted(): string
  getType(): __DOC__Type
  isValid(): boolean
  isEmpty(): boolean
  /** Value equality. Use it instead of `===`. */
  equals(other: __DOC__): boolean
  /** Same as getFormatted(). */
  toString(): string
  /** Same as getValue(), so JSON keeps the raw value. */
  toJSON(): string
}
