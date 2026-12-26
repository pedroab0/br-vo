/**
 * @fileoverview CNS namespace, built by the generic factory from ./rules.
 * @module br-vo/cns
 */
import { defineDocument, type DocumentVO, type ValidDocumentVO } from '../../core'
import { CNS_ALPHANUMERIC, CNS_LENGTH, CNS_MASK, CNS_MESSAGE, CNS_MIN_LENGTH, CNS_PATTERN, validateCNS, type CNSType } from './rules'

export { CNS_TYPES, type CNSType } from './rules'

export const CNS = /* @__PURE__ */ defineDocument({
  kind: 'cns',
  message: CNS_MESSAGE,
  length: CNS_LENGTH,
  minLength: CNS_MIN_LENGTH,
  mask: CNS_MASK,
  pattern: CNS_PATTERN,
  alphanumeric: CNS_ALPHANUMERIC,
  validate: validateCNS,
})

export type CNSValueObject = DocumentVO<'cns', Exclude<CNSType, 'invalid'>>
export type ValidCNS = ValidDocumentVO<'cns', Exclude<CNSType, 'invalid'>>
