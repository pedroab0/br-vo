/**
 * @fileoverview PLACA namespace, built by the generic factory from ./rules.
 * @module br-vo/placa
 */
import { defineDocument, type DocumentVO, type ValidDocumentVO } from '../../core'
import { PLACA_ALPHANUMERIC, PLACA_LENGTH, PLACA_MASK, PLACA_MESSAGE, PLACA_MIN_LENGTH, PLACA_PATTERN, validatePLACA, type PLACAType } from './rules'

export { PLACA_TYPES, type PLACAType } from './rules'

export const PLACA = /* @__PURE__ */ defineDocument({
  kind: 'placa',
  message: PLACA_MESSAGE,
  length: PLACA_LENGTH,
  minLength: PLACA_MIN_LENGTH,
  mask: PLACA_MASK,
  pattern: PLACA_PATTERN,
  alphanumeric: PLACA_ALPHANUMERIC,
  validate: validatePLACA,
})

export type PLACAValueObject = DocumentVO<'placa', Exclude<PLACAType, 'invalid'>>
export type ValidPLACA = ValidDocumentVO<'placa', Exclude<PLACAType, 'invalid'>>
