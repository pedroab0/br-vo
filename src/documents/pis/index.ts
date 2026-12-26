/**
 * @fileoverview PIS namespace, built by the generic factory from ./rules.
 */
import { defineDocument, type DocumentVO, type ValidDocumentVO } from '../../core'
import { PIS_ALPHANUMERIC, PIS_LENGTH, PIS_MASK, PIS_MESSAGE, PIS_MIN_LENGTH, PIS_PATTERN, validatePIS, type PISType } from './rules'

export { PIS_TYPES, type PISType } from './rules'

/**
 * PIS, PASEP, NIT or NIS, 11 digits: all four follow the same rule.
 *
 * @example
 * PIS.create('12056412545').getFormatted() // '120.56412.54-5'
 */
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

/** A PIS, valid or not. */
export type PISValueObject = DocumentVO<'pis', Exclude<PISType, 'invalid'>>
/** A PIS known to be valid, obtained by checking `isValid()` or `valid`. */
export type ValidPIS = ValidDocumentVO<'pis', Exclude<PISType, 'invalid'>>
