/**
 * @fileoverview TITULO namespace, built by the generic factory from ./rules.
 */
import { defineDocument, type DocumentVO, type ValidDocumentVO } from '../../core'
import { TITULO_ALPHANUMERIC, TITULO_LENGTH, TITULO_MASK, TITULO_MESSAGE, TITULO_MIN_LENGTH, TITULO_PATTERN, validateTITULO, type TITULOType } from './rules'

export { TITULO_TYPES, type TITULOType } from './rules'

/**
 * Título de eleitor, 12 digits. Those printed without leading zeros get them back.
 *
 * @example
 * TITULO.create('102385010671').getFormatted() // '1023 8501 0671'
 */
export const TITULO = /* @__PURE__ */ defineDocument({
  kind: 'titulo',
  message: TITULO_MESSAGE,
  length: TITULO_LENGTH,
  minLength: TITULO_MIN_LENGTH,
  mask: TITULO_MASK,
  pattern: TITULO_PATTERN,
  alphanumeric: TITULO_ALPHANUMERIC,
  validate: validateTITULO,
})

/** A título de eleitor, valid or not. */
export type TITULOValueObject = DocumentVO<'titulo', Exclude<TITULOType, 'invalid'>>
/** A título de eleitor known to be valid, obtained by checking `isValid()` or `valid`. */
export type ValidTITULO = ValidDocumentVO<'titulo', Exclude<TITULOType, 'invalid'>>
