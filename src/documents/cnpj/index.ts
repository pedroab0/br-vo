/**
 * @fileoverview CNPJ namespace, built by the generic factory from ./rules.
 */
import { defineDocument, type DocumentVO, type ValidDocumentVO } from '../../core'
import { CNPJ_ALPHANUMERIC, CNPJ_LENGTH, CNPJ_MASK, CNPJ_MESSAGE, CNPJ_MIN_LENGTH, CNPJ_PATTERN, validateCNPJ, type CNPJType } from './rules'

export { CNPJ_TYPES, type CNPJType } from './rules'

/**
 * CNPJ, numeric or alphanumeric.
 *
 * @example
 * CNPJ.create('12ABC34501DE35').getFormatted() // '12.ABC.345/01DE-35'
 */
export const CNPJ = /* @__PURE__ */ defineDocument({
  kind: 'cnpj',
  message: CNPJ_MESSAGE,
  length: CNPJ_LENGTH,
  minLength: CNPJ_MIN_LENGTH,
  mask: CNPJ_MASK,
  pattern: CNPJ_PATTERN,
  alphanumeric: CNPJ_ALPHANUMERIC,
  validate: validateCNPJ,
})

/** A CNPJ, valid or not. */
export type CNPJValueObject = DocumentVO<'cnpj', Exclude<CNPJType, 'invalid'>>
/** A CNPJ known to be valid, obtained by checking `isValid()` or `valid`. */
export type ValidCNPJ = ValidDocumentVO<'cnpj', Exclude<CNPJType, 'invalid'>>
