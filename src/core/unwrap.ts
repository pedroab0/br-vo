/**
 * @fileoverview Reads the raw value of a Value Object. Internal, not exported by the package.
 * @module br-vo/core/unwrap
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
