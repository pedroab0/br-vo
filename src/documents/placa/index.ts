/**
 * @fileoverview PLACA namespace, built by the generic factory from ./rules.
 */
import { defineDocument, type DocumentVO, type ValidDocumentVO } from '../../core'
import { PLACA_ALPHANUMERIC, PLACA_LENGTH, PLACA_MASK, PLACA_MESSAGE, PLACA_MIN_LENGTH, PLACA_PATTERN, validatePLACA, type PLACAType } from './rules'

export { PLACA_TYPES, type PLACAType } from './rules'

/**
 * Vehicle plate, old (ABC-1234) or Mercosul (ABC1D23). It has no check digit.
 *
 * @example
 * PLACA.create('BRA2E19').getType() // 'mercosul'
 */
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

/** A vehicle plate, valid or not. */
export type PLACAValueObject = DocumentVO<'placa', Exclude<PLACAType, 'invalid'>>
/** A vehicle plate known to be valid, obtained by checking `isValid()` or `valid`. */
export type ValidPLACA = ValidDocumentVO<'placa', Exclude<PLACAType, 'invalid'>>
