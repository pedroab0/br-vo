/**
 * @fileoverview Placa de veículo: old format (ABC-1234) or Mercosul (ABC1D23).
 * No check digit; validation is structural.
 * @module br-vo/documents/placa
 */
import { defineDocument, type DocumentVO } from '../core'

/**
 * @example
 * PLACA.create('abc1234').getFormatted() // 'ABC-1234'
 * PLACA.create('ABC1D23').getType() // 'mercosul'
 */
export const PLACA = defineDocument({
  kind: 'placa',
  message: 'Placa inválida',
  length: 7,
  // The dash only exists in the old format, recognizable from the 5th character on.
  mask: (value) => (/^[A-Z]{3}\d{2}/.test(value) ? '###-####' : '#######'),
  alphanumeric: true,
  validate(value) {
    if (/^[A-Z]{3}\d{4}$/.test(value)) return 'old'
    if (/^[A-Z]{3}\d[A-Z]\d{2}$/.test(value)) return 'mercosul'
    return null
  },
})

export type PLACAValueObject = DocumentVO<'placa', 'old' | 'mercosul'>
