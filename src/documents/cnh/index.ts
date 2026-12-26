/**
 * @fileoverview CNH namespace, built by the generic factory from ./rules.
 * @module br-vo/cnh
 */
import { defineDocument, type DocumentVO, type ValidDocumentVO } from '../../core'
import { CNH_ALPHANUMERIC, CNH_LENGTH, CNH_MASK, CNH_MESSAGE, CNH_MIN_LENGTH, CNH_PATTERN, validateCNH, type CNHType } from './rules'

export { CNH_TYPES, type CNHType } from './rules'

export const CNH = /* @__PURE__ */ defineDocument({
  kind: 'cnh',
  message: CNH_MESSAGE,
  length: CNH_LENGTH,
  minLength: CNH_MIN_LENGTH,
  mask: CNH_MASK,
  pattern: CNH_PATTERN,
  alphanumeric: CNH_ALPHANUMERIC,
  validate: validateCNH,
})

export type CNHValueObject = DocumentVO<'cnh', Exclude<CNHType, 'invalid'>>
export type ValidCNH = ValidDocumentVO<'cnh', Exclude<CNHType, 'invalid'>>
