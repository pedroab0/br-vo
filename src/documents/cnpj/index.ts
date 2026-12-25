/**
 * @fileoverview CNPJ namespace, built by the generic factory from ./rules.
 * @module br-vo/cnpj
 */
import { defineDocument, type DocumentVO } from '../../core'
import { CNPJ_ALPHANUMERIC, CNPJ_LENGTH, CNPJ_MASK, CNPJ_MESSAGE, CNPJ_MIN_LENGTH, validateCNPJ, type CNPJType } from './rules'

export { CNPJ_TYPES, type CNPJType } from './rules'

export const CNPJ = defineDocument({
  kind: 'cnpj',
  message: CNPJ_MESSAGE,
  length: CNPJ_LENGTH,
  minLength: CNPJ_MIN_LENGTH,
  mask: CNPJ_MASK,
  alphanumeric: CNPJ_ALPHANUMERIC,
  validate: validateCNPJ,
})

export type CNPJValueObject = DocumentVO<'cnpj', Exclude<CNPJType, 'invalid'>>
