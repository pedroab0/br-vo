/**
 * @fileoverview RENAVAM namespace, built by the generic factory from ./rules.
 * @module br-vo/renavam
 */
import { defineDocument, type DocumentVO, type ValidDocumentVO } from '../../core'
import { RENAVAM_ALPHANUMERIC, RENAVAM_LENGTH, RENAVAM_MASK, RENAVAM_MESSAGE, RENAVAM_MIN_LENGTH, RENAVAM_PATTERN, validateRENAVAM, type RENAVAMType } from './rules'

export { RENAVAM_TYPES, type RENAVAMType } from './rules'

export const RENAVAM = /* @__PURE__ */ defineDocument({
  kind: 'renavam',
  message: RENAVAM_MESSAGE,
  length: RENAVAM_LENGTH,
  minLength: RENAVAM_MIN_LENGTH,
  mask: RENAVAM_MASK,
  pattern: RENAVAM_PATTERN,
  alphanumeric: RENAVAM_ALPHANUMERIC,
  validate: validateRENAVAM,
})

export type RENAVAMValueObject = DocumentVO<'renavam', Exclude<RENAVAMType, 'invalid'>>
export type ValidRENAVAM = ValidDocumentVO<'renavam', Exclude<RENAVAMType, 'invalid'>>
