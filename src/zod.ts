/**
 * @fileoverview Zod schema that validates a raw string and transforms it into
 * the document's Value Object. Works with zod 3.23+ and 4.
 * @module br-vo/zod
 */
import { z } from 'zod'
import type { Document } from './core'

/**
 * @param doc - Any document namespace (CPF, CNPJ, CNH...)
 * @param message - Error message when invalid (default: the document's, e.g. 'CPF inválido')
 * @param notRequired - When true, '', null and undefined become `doc.empty()` instead of failing
 *
 * @example
 * const schema = z.object({ cpf: transformSchema(CPF), cnpj: transformSchema(CNPJ, undefined, true) })
 * schema.parse({ cpf: '529.982.247-25', cnpj: '' }).cpf.getValue() // '52998224725'
 */
export function transformSchema<K extends string, T extends string>(
  doc: Document<K, T>,
  message: string = doc.message,
  notRequired: boolean = false
) {
  const toString = (val: unknown) => (val === null || val === undefined ? '' : val)

  if (notRequired) {
    return z
      .preprocess((val) => String(toString(val)), z.string())
      .refine((val) => val === '' || doc.isValid(val), { message })
      .transform((val) => (val === '' ? doc.empty() : doc.create(val)))
  }

  return z
    .preprocess(toString, z.string().min(1, 'Campo obrigatório'))
    .refine((val) => doc.isValid(val), { message })
    .transform((val) => doc.create(val))
}
