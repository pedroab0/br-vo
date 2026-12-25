/**
 * @fileoverview __DOC__ Factory Helper: unwrap
 *
 * @module domain/documents/__doc__/factory/helpers/unwrap
 */

/**
 * A Value Object gives its raw value, even when invalid (String() would give '')
 * and even when it is a copy without the brand, as React Hook Form makes of
 * default values. Anything else is returned as is.
 */
export function unwrap(value: unknown): unknown {
  if (typeof value !== 'object' || value === null || !('toJSON' in value)) return value

  return typeof value.toJSON === 'function' ? value.toJSON() : value
}
