/**
 * @fileoverview PIS namespace, built by the generic factory from ./rules.
 * @module br-vo/pis
 */
import { defineDocument, type DocumentVO, type ValidDocumentVO } from '../../core'
import { PIS_ALPHANUMERIC, PIS_LENGTH, PIS_MASK, PIS_MESSAGE, PIS_MIN_LENGTH, PIS_PATTERN, validatePIS, type PISType } from './rules'

export { PIS_TYPES, type PISType } from './rules'

export const PIS = /* @__PURE__ */ defineDocument({
  kind: 'pis',
  message: PIS_MESSAGE,
  length: PIS_LENGTH,
  minLength: PIS_MIN_LENGTH,
  mask: PIS_MASK,
  pattern: PIS_PATTERN,
  alphanumeric: PIS_ALPHANUMERIC,
  validate: validatePIS,
})

export type PISValueObject = DocumentVO<'pis', Exclude<PISType, 'invalid'>>
export type ValidPIS = ValidDocumentVO<'pis', Exclude<PISType, 'invalid'>>
