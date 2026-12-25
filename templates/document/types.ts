/**
 * @fileoverview __DOC__ Value Object type and brand.
 *
 * @module domain/documents/__doc__/types
 */

import type { __DOC___TYPES, __DOC__Type } from './rules'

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
export interface __DOC__ {
  readonly [__DOC___BRAND]: true
  /** Normalized value: no mask, uppercase. */
  readonly value: string
  readonly type: __DOC__Type
  readonly valid: boolean
  getValue(): string
  /** Masked value, or '' when invalid. */
  getFormatted(): string
  getType(): __DOC__Type
  /** Narrows to Valid__DOC__, so a valid __DOC__ can be required by type. */
  isValid(): this is Valid__DOC__
  isEmpty(): boolean
  /** Value equality. Use it instead of `===`. */
  equals(other: __DOC__): boolean
  /** Same as getFormatted(). */
  toString(): string
  /** Same as getValue(), so JSON keeps the raw value. */
  toJSON(): string
}

/**
 * A __DOC__ known to be valid. Use it in signatures that must not receive an
 * empty or invalid __DOC__; obtain it by checking `isValid()`.
 */
export interface Valid__DOC__ extends __DOC__ {
  readonly type: Exclude<__DOC__Type, typeof __DOC___TYPES.INVALID>
  readonly valid: true
  getType(): Exclude<__DOC__Type, typeof __DOC___TYPES.INVALID>
}
