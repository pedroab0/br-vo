/**
 * @fileoverview CNPJ namespace, built by the generic factory from ./rules.
 * @module br-vo/cnpj
 */
import { defineDocument, type DocumentVO, type ValidDocumentVO } from '../../core'
import { CNPJ_ALPHANUMERIC, CNPJ_LENGTH, CNPJ_MASK, CNPJ_MESSAGE, CNPJ_MIN_LENGTH, CNPJ_PATTERN, validateCNPJ, type CNPJType } from './rules'

export { CNPJ_TYPES, type CNPJType } from './rules'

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

export type CNPJValueObject = DocumentVO<'cnpj', Exclude<CNPJType, 'invalid'>>
export type ValidCNPJ = ValidDocumentVO<'cnpj', Exclude<CNPJType, 'invalid'>>
