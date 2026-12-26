/**
 * @fileoverview CEP namespace, built by the generic factory from ./rules.
 */
import { defineDocument, type DocumentVO, type ValidDocumentVO } from '../../core'
import { CEP_ALPHANUMERIC, CEP_LENGTH, CEP_MASK, CEP_MESSAGE, CEP_MIN_LENGTH, CEP_PATTERN, validateCEP, type CEPType } from './rules'

export { CEP_TYPES, type CEPType } from './rules'

/**
 * CEP. It has no check digit, so a valid one may not exist.
 *
 * @example
 * CEP.create('01310100').getFormatted() // '01310-100'
 */
export const CEP = /* @__PURE__ */ defineDocument({
  kind: 'cep',
  message: CEP_MESSAGE,
  length: CEP_LENGTH,
  minLength: CEP_MIN_LENGTH,
  mask: CEP_MASK,
  pattern: CEP_PATTERN,
  alphanumeric: CEP_ALPHANUMERIC,
  validate: validateCEP,
})

/** A CEP, valid or not. */
export type CEPValueObject = DocumentVO<'cep', Exclude<CEPType, 'invalid'>>
/** A CEP known to be valid, obtained by checking `isValid()` or `valid`. */
export type ValidCEP = ValidDocumentVO<'cep', Exclude<CEPType, 'invalid'>>
