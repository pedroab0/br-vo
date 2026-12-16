/**
 * @fileoverview Zod schema that validates a raw string and transforms it into
 * the document's Value Object. Works with zod 3.23+ and 4.
 * @module br-vo/zod
 */
import { z } from 'zod'
import type { Document } from './core'
import { CEP, CNH, CNPJ, CNS, CPF, PIS, PLACA, RENAVAM, TITULO } from './index'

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

/*
 * One schema per document, with the same names as the code copied by `npx br-vo add <doc> zod`.
 * Same parameters as transformSchema, without the document.
 */
type Options = [message?: string, notRequired?: boolean]
export const cpfTransformSchema = (...args: Options) => transformSchema(CPF, ...args)
export const cnpjTransformSchema = (...args: Options) => transformSchema(CNPJ, ...args)
export const cnhTransformSchema = (...args: Options) => transformSchema(CNH, ...args)
export const renavamTransformSchema = (...args: Options) => transformSchema(RENAVAM, ...args)
export const pisTransformSchema = (...args: Options) => transformSchema(PIS, ...args)
export const tituloTransformSchema = (...args: Options) => transformSchema(TITULO, ...args)
export const cnsTransformSchema = (...args: Options) => transformSchema(CNS, ...args)
export const cepTransformSchema = (...args: Options) => transformSchema(CEP, ...args)
export const placaTransformSchema = (...args: Options) => transformSchema(PLACA, ...args)
