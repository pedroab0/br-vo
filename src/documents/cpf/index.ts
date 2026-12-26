/**
 * @fileoverview CPF namespace, built by the generic factory from ./rules.
 */
import { defineDocument, type DocumentVO, type ValidDocumentVO } from '../../core'
import { CPF_ALPHANUMERIC, CPF_LENGTH, CPF_MASK, CPF_MESSAGE, CPF_MIN_LENGTH, CPF_PATTERN, validateCPF, type CPFType } from './rules'

export { CPF_TYPES, type CPFType } from './rules'

/**
 * CPF: numeric, 11 digits.
 *
 * @example
 * CPF.create('529.982.247-25').getValue() // '52998224725'
 */
export const CPF = /* @__PURE__ */ defineDocument({
  kind: 'cpf',
  message: CPF_MESSAGE,
  length: CPF_LENGTH,
  minLength: CPF_MIN_LENGTH,
  mask: CPF_MASK,
  pattern: CPF_PATTERN,
  alphanumeric: CPF_ALPHANUMERIC,
  validate: validateCPF,
})

/** A CPF, valid or not. */
export type CPFValueObject = DocumentVO<'cpf', Exclude<CPFType, 'invalid'>>
/** A CPF known to be valid, obtained by checking `isValid()` or `valid`. */
export type ValidCPF = ValidDocumentVO<'cpf', Exclude<CPFType, 'invalid'>>
