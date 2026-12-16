/**
 * @fileoverview CEP (Código de Endereçamento Postal): 8 digits, no check digit.
 * Validation is structural only; it does not prove the CEP exists.
 * @module br-vo/documents/cep
 */
import { defineDocument, type DocumentVO } from '../core'

/**
 * @example
 * CEP.create('01310100').getFormatted() // '01310-100'
 */
export const CEP = defineDocument({
  kind: 'cep',
  message: 'CEP inválido',
  length: 8,
  mask: '#####-###',
  validate: (value) => (/^\d{8}$/.test(value) && value !== '00000000' ? 'numeric' : null),
})

export type CEPValueObject = DocumentVO<'cep', 'numeric'>
