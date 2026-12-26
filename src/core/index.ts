/**
 * @fileoverview Generic Value Object factory shared by every Brazilian document.
 *
 * Each document (CPF, CNPJ, CNH...) only declares its length, mask and check
 * digit rule (src/documents/<doc>/rules.ts) in a `DocumentSpec`; `defineDocument` turns that spec into the
 * full namespace (create, fromUnknown, empty, is, isValid, format, isFormatted,
 * maskInput, normalize) and immutable, branded Value Objects.
 *
 * @module br-vo/core
 */
import { unwrap } from './unwrap'

/**
 * Runtime brand. Symbol.for() keeps it equal across realms and bundles.
 * Its value on a VO is the document kind ('cpf', 'cnpj'...), so a CPF never
 * passes as a CNPJ, at runtime or in TypeScript.
 */
export const DOCUMENT_BRAND: unique symbol = Symbol.for('@br-vo/document')

const INVALID = 'invalid' as const

/** Immutable Value Object for one document of kind `K` with format types `T`. */
export interface DocumentVO<K extends string, T extends string> {
  readonly [DOCUMENT_BRAND]: K
  /** Normalized value (no mask, uppercase). */
  readonly value: string
  readonly type: T | typeof INVALID
  readonly valid: boolean
  getValue(): string
  /** Masked value, or '' when invalid. */
  getFormatted(): string
  getType(): T | typeof INVALID
  /** Narrows to ValidDocumentVO, so valid documents can be required by type. */
  isValid(): this is ValidDocumentVO<K, T>
  isEmpty(): boolean
  /** Value equality. Always use it instead of `===`. */
  equals(other: DocumentVO<K, T>): boolean
  /** Same as getFormatted(). */
  toString(): string
  /** Same as getValue(), so JSON stores the raw value. */
  toJSON(): string
}

/** A DocumentVO known to be valid. Obtained by checking `isValid()`. */
export interface ValidDocumentVO<K extends string, T extends string> extends DocumentVO<K, T> {
  readonly type: T
  readonly valid: true
  getType(): T
}

/** What a document must declare; everything else is derived. */
export type DocumentSpec<K extends string, T extends string> = {
  kind: K
  /** Default Zod error message, e.g. 'CPF inválido'. */
  message: string
  /** Length of the normalized value. */
  length: number
  /** Shorter values, down to this length, get their missing leading zeros back when that makes them valid. */
  minLength?: number
  /** '#' is one character, anything else is a literal. A function picks the mask from the (partial) value. */
  mask: string | ((value: string) => string)
  /** Letters are kept while typing (maskInput). Numeric documents drop them. */
  alphanumeric?: boolean
  /** Receives a normalized value of exactly `length` chars; returns its format type, or 'invalid'. */
  validate(value: string): T | typeof INVALID
}

/** The namespace returned by defineDocument, e.g. `CPF`. */
export type DocumentNamespace<K extends string, T extends string> = {
  readonly kind: K
  readonly message: string
  create(input: string): DocumentVO<K, T>
  /** Strings, whole numbers and Value Objects; anything else becomes empty(). */
  fromUnknown(value: unknown): DocumentVO<K, T>
  empty(): DocumentVO<K, T>
  is(value: unknown): value is DocumentVO<K, T>
  isValid(input: string): boolean
  format(input: string): string
  isFormatted(input: string): boolean
  maskInput(input: string): string
  normalize(input: string): string
}

/** Trims, strips everything but letters and digits, uppercases. */
export function normalize(input: string): string {
  if (!input) return ''
  return String(input).replace(/[^A-Za-z0-9]/g, '').toUpperCase()
}

/** Fills '#' slots in order; a literal is written only if a character follows it. */
export function applyMask(mask: string, chars: string): string {
  let out = ''
  let i = 0
  for (const slot of mask) {
    if (i >= chars.length) break
    out += slot === '#' ? chars[i++] : slot
  }
  return out
}

export function defineDocument<K extends string, T extends string>(
  spec: DocumentSpec<K, T>
): DocumentNamespace<K, T> {
  const maskFor = (value: string) => (typeof spec.mask === 'string' ? spec.mask : spec.mask(value))
  const typeOf = (value: string) => (value.length === spec.length ? spec.validate(value) : INVALID)

  function completeZeros(value: string): string {
    if (value.length < (spec.minLength ?? spec.length) || value.length >= spec.length) return value
    const completed = value.padStart(spec.length, '0')
    return spec.validate(completed) === INVALID ? value : completed
  }

  function build(value: string, type: T | typeof INVALID): DocumentVO<K, T> {
    const valid = type !== INVALID
    const formatted = valid ? applyMask(maskFor(value), value) : ''
    return Object.freeze({
      [DOCUMENT_BRAND]: spec.kind,
      value,
      type,
      valid,
      getValue: () => value,
      getFormatted: () => formatted,
      getType: () => type,
      // Cast: TypeScript only allows `this is ...` in interfaces and classes.
      isValid: (() => valid) as DocumentVO<K, T>['isValid'],
      isEmpty: () => value === '',
      equals: (other: DocumentVO<K, T>) => is(other) && other.value === value,
      toString: () => formatted,
      toJSON: () => value,
    })
  }

  function is(value: unknown): value is DocumentVO<K, T> {
    return (
      value !== null &&
      typeof value === 'object' &&
      (value as Record<symbol, unknown>)[DOCUMENT_BRAND] === spec.kind
    )
  }

  function create(input: string): DocumentVO<K, T> {
    const value = completeZeros(normalize(input))
    return build(value, value ? typeOf(value) : INVALID)
  }

  function fromUnknown(value: unknown): DocumentVO<K, T> {
    try {
      if (is(value)) return value
      const raw = unwrap(value)
      const isInteger = (typeof raw === 'number' || typeof raw === 'bigint') && /^\d+$/.test(String(raw))
      return typeof raw === 'string' || isInteger ? create(String(raw)) : build('', INVALID)
    } catch {
      // A getter or Proxy that throws is junk too.
      return build('', INVALID)
    }
  }

  function format(input: string): string {
    if (!input) return ''
    const value = completeZeros(normalize(input))
    if (value.length < spec.length) return input
    const trimmed = value.slice(0, spec.length)
    return applyMask(maskFor(trimmed), trimmed)
  }

  return Object.freeze({
    kind: spec.kind,
    message: spec.message,
    create,
    fromUnknown,
    empty: () => build('', INVALID),
    is,
    isValid: (input: string) => typeOf(completeZeros(normalize(input))) !== INVALID,
    format,
    isFormatted(input: string) {
      const value = normalize(input)
      if (value.length !== spec.length || (!spec.alphanumeric && /\D/.test(value))) return false
      return format(input) === String(input).toUpperCase()
    },
    maskInput(input: string) {
      const chars = normalize(input)
        .replace(spec.alphanumeric ? /[^A-Z0-9]/g : /\D/g, '')
        .slice(0, spec.length)
      return applyMask(maskFor(chars), chars)
    },
    normalize,
  })
}
