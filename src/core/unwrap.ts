/**
 * @fileoverview Reads the value of a Value Object. Internal, not exported by the package.
 */

/**
 * A Value Object of this kind gives its normalized value, even when invalid (String()
 * would give '') and even when it is a copy without the brand, as React Hook Form makes
 * of default values. Anything else, such as another document, is returned as is.
 */
export function unwrap(value: unknown, kind: string): unknown {
  if (typeof value !== 'object' || value === null) return value

  const copy = value as Record<string, unknown>
  const matches = copy.kind === kind && typeof copy.value === 'string' && typeof copy.toJSON === 'function'
  return matches ? copy.value : value
}

/** What a schema validates: z.string() rejects whatever does not become a string here. */
export function schemaInput(input: unknown, kind: string): unknown {
  try {
    return unwrap(input, kind) ?? ''
  } catch {
    // Reading a field of an unknown object can throw. Treat it as invalid data.
    return null
  }
}
