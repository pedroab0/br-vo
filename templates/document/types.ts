/**
 * @fileoverview __DOC__ Value Object type and brand.
 *
 * @module domain/documents/__doc__/types
 */

import type { __DOC___TYPES, __DOC__Type } from './rules'

/**
 * Runtime brand, with the document kind as its value. It tells a Value Object from a
 * copy or a look-alike. Symbol.for() keeps it equal across realms and in the br-vo
 * package, so both recognize each other's documents.
 */
export const DOCUMENT_BRAND = Symbol.for('@br-vo/document')

interface __DOC__Base {
  /** Tells documents apart: another document is never accepted as a __DOC__. */
  readonly kind: '__doc__'
  /** Normalized value: no mask, uppercase. */
  readonly value: string
  getValue(): string
  /** Masked value, or '' when invalid. */
  getFormatted(): string
  /** Narrows to Valid__DOC__, so a valid __DOC__ can be required by type. */
  isValid(): this is Valid__DOC__
  isEmpty(): boolean
  /** Value equality. Use it instead of `===`. */
  equals(other: __DOC__): boolean
  /** Same as getFormatted(). */
  toString(): string
  /** Same as getValue(), so JSON stores the normalized value. */
  toJSON(): string
}

/**
 * A __DOC__ known to be valid. Use it in signatures that must not receive an
 * empty or invalid __DOC__; obtain it by checking `isValid()` or `valid`.
 */
export interface Valid__DOC__ extends __DOC__Base {
  readonly type: Exclude<__DOC__Type, typeof __DOC___TYPES.INVALID>
  readonly valid: true
  getType(): Exclude<__DOC__Type, typeof __DOC___TYPES.INVALID>
}

interface Invalid__DOC__ extends __DOC__Base {
  readonly type: typeof __DOC___TYPES.INVALID
  readonly valid: false
  getType(): typeof __DOC___TYPES.INVALID
}

/**
 * __DOC__ Value Object.
 *
 * Immutable object with validation state and utility methods.
 * Created via `__DOC__.create()`.
 */
export type __DOC__ = Valid__DOC__ | Invalid__DOC__
