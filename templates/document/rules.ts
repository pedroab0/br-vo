/**
 * @fileoverview Template fixture, never copied.
 * It only exists so the templates type-check: the CLI writes the real rules of
 * each document (src/documents/<doc>/rules.ts) in its place.
 */
export const __DOC___LENGTH = 3
export const __DOC___MIN_LENGTH = 2
export const __DOC___MASK: string | ((value: string) => string) = '#-##'
export const __DOC___PATTERN = /^\d{3}$/
export const __DOC___ALPHANUMERIC: boolean = false
export const __DOC___MESSAGE = 'Inválido'

export const __DOC___TYPES = {
  NUMERIC: 'numeric',
  INVALID: 'invalid',
} as const

export type __DOC__Type = (typeof __DOC___TYPES)[keyof typeof __DOC___TYPES]

export function validate__DOC__(value: string): __DOC__Type {
  return __DOC___PATTERN.test(value) ? __DOC___TYPES.NUMERIC : __DOC___TYPES.INVALID
}
