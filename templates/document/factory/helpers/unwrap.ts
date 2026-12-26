/**
 * @fileoverview unwrap and schemaInput: read a __DOC__ that comes from outside.
 *
 * Shared by fromUnknown() and the Zod schema, so both accept the same objects.
 *
 * @module __doc__/factory/helpers/unwrap
 */

/**
 * A __DOC__ gives its normalized value, even when invalid (String()
 * would give '') and even when it is a copy without the brand, as React Hook Form makes
 * of default values. Anything else, such as another document, is returned as is.
 */
export function unwrap(value: unknown): unknown {
  if (typeof value !== 'object' || value === null) return value

  const copy = value as Record<string, unknown>
  const matches =
    copy.kind === '__doc__' && typeof copy.value === 'string' && typeof copy.toJSON === 'function'
  return matches ? copy.value : value
}

/** What a schema validates: z.string() rejects whatever does not become a string here. */
export function schemaInput(input: unknown): unknown {
  try {
    return unwrap(input) ?? ''
  } catch {
    // Reading a field of an unknown object can throw. Treat it as invalid data.
    return null
  }
}
