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
  if (typeof value !== 'object' || value === null) return value
  // toJSON tells a Value Object from a plain { value }, such as a select option.
  if (!('value' in value) || !('toJSON' in value)) return value

  return typeof value.value === 'string' && typeof value.toJSON === 'function' ? value.value : value
}

/** True for the Value Object of any document, by its brand (a copy without the brand is not one). */
function isDocument(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return false

  return Object.getOwnPropertySymbols(value).some((key) => String(key).startsWith('Symbol(@br-vo/'))
}

/**
 * The text a schema validates. Another document's Value Object, or an object that
 * cannot be read, becomes null, which z.string() rejects.
 */
export function schemaInput(input: unknown, is: (value: unknown) => boolean): unknown {
  try {
    return isDocument(input) && !is(input) ? null : (unwrap(input) ?? '')
  } catch {
    return null
  }
}
