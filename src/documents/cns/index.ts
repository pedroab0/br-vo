/**
 * @fileoverview CNS namespace, built by the generic factory from ./rules.
 */
import { defineDocument, type DocumentVO, type ValidDocumentVO } from '../../core'
import { CNS_ALPHANUMERIC, CNS_LENGTH, CNS_MASK, CNS_MESSAGE, CNS_MIN_LENGTH, CNS_PATTERN, validateCNS, type CNSType } from './rules'

export { CNS_TYPES, type CNSType } from './rules'

/**
 * CNS (Cartão Nacional de Saúde, Cartão SUS), validated like the ANS does.
 *
 * @example
 * CNS.create('898001000010009').getType() // 'provisional'
 */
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

/** A CNS, valid or not. */
export type CNSValueObject = DocumentVO<'cns', Exclude<CNSType, 'invalid'>>
/** A CNS known to be valid, obtained by checking `isValid()` or `valid`. */
export type ValidCNS = ValidDocumentVO<'cns', Exclude<CNSType, 'invalid'>>
