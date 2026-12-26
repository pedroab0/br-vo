/**
 * @fileoverview The __DOC__ type and its runtime brand.
 *
 * A __DOC__ is either valid or invalid, and checking isValid() or `valid` tells TypeScript
 * which. ./index exports the type as __DOC__ValueObject, because __DOC__ is the namespace there.
 *
 * @module __doc__/types
 */

import type { __DOC___TYPES, __DOC__Type } from './rules'

/**
 * Runtime brand, with the document kind as its value. A copy carries it too, so
 * is__DOC__() also requires a frozen object. Symbol.for() keeps it equal across realms
 * and in the br-vo package, so both recognize each other's documents.
 */
export const DOCUMENT_BRAND = Symbol.for('@br-vo/document')

interface __DOC__Base {
  /** Tells documents apart: another document is never accepted as a __DOC__. */
  readonly kind: '__doc__'
  /** Normalized value: no mask, uppercase. */
  readonly value: string
  /** Same as `value`. */
  getValue(): string
  /** Masked value, or '' when invalid. */
  getFormatted(): string
  /** Narrows to Valid__DOC__, so a valid __DOC__ can be required by type. */
  isValid(): this is Valid__DOC__
  /** True when there is no value. A wrong __DOC__ is invalid but not empty. */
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
  /** Format type, one of __DOC___TYPES. */
  readonly type: Exclude<__DOC__Type, typeof __DOC___TYPES.INVALID>
  /** Same as `isValid()`. */
  readonly valid: true
  /** Same as `type`. */
  getType(): Exclude<__DOC__Type, typeof __DOC___TYPES.INVALID>
}

interface Invalid__DOC__ extends __DOC__Base {
  /** Always 'invalid'. */
  readonly type: typeof __DOC___TYPES.INVALID
  /** Same as `isValid()`. */
  readonly valid: false
  /** Same as `type`. */
  getType(): typeof __DOC___TYPES.INVALID
}

/**
 * A __DOC__, valid or not. It never changes after `__DOC__.create()` returns it.
 */
export type __DOC__ = Valid__DOC__ | Invalid__DOC__
