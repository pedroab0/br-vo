/**
 * @fileoverview TITULO namespace, built by the generic factory from ./rules.
 * @module br-vo/titulo
 */
import { defineDocument, type DocumentVO, type ValidDocumentVO } from '../../core'
import { TITULO_ALPHANUMERIC, TITULO_LENGTH, TITULO_MASK, TITULO_MESSAGE, TITULO_MIN_LENGTH, TITULO_PATTERN, validateTITULO, type TITULOType } from './rules'

export { TITULO_TYPES, type TITULOType } from './rules'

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

export type TITULOValueObject = DocumentVO<'titulo', Exclude<TITULOType, 'invalid'>>
export type ValidTITULO = ValidDocumentVO<'titulo', Exclude<TITULOType, 'invalid'>>
