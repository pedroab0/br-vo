/**
 * @fileoverview CNH namespace, built by the generic factory from ./rules.
 */
import { defineDocument, type DocumentVO, type ValidDocumentVO } from '../../core'
import { CNH_ALPHANUMERIC, CNH_LENGTH, CNH_MASK, CNH_MESSAGE, CNH_MIN_LENGTH, CNH_PATTERN, validateCNH, type CNHType } from './rules'

export { CNH_TYPES, type CNHType } from './rules'

/**
 * CNH: the registration number (número de registro), 11 digits.
 *
 * @example
 * CNH.create('02650306461').isValid() // true
 */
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

/** A CNH, valid or not. */
export type CNHValueObject = DocumentVO<'cnh', Exclude<CNHType, 'invalid'>>
/** A CNH known to be valid, obtained by checking `isValid()` or `valid`. */
export type ValidCNH = ValidDocumentVO<'cnh', Exclude<CNHType, 'invalid'>>
