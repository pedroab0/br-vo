/**
 * @fileoverview Zod schema that validates a raw string and transforms it into
 * the document's Value Object. Works with zod 3.23.8+ and 4.
 * @module br-vo/zod
 */
import { z } from 'zod'
import type { DocumentNamespace, DocumentVO, ValidDocumentVO } from './core'
import { schemaInput } from './core/unwrap'
import { CEP, CNH, CNPJ, CNS, CPF, PIS, PLACA, RENAVAM, TITULO } from './index'

/** A required schema always outputs a valid document; an optional one may output an empty one. */
type Output<K extends string, T extends string, Required extends boolean> = Required extends true
  ? ValidDocumentVO<K, T>
  : DocumentVO<K, T>

type SchemaOptions<Required extends boolean> = {
  /** Error message when invalid. Default: the document's, e.g. 'CPF inválido'. */
  message?: string
  /** Error message when a required field is blank. Default: 'Campo obrigatório'. */
  requiredMessage?: string
  /** When false, blank input ('', spaces, an unfilled mask, null, undefined) becomes `doc.empty()` instead of failing. */
  required?: Required
}

/**
 * Accepts a string or an existing Value Object of the same document (e.g. a form default).
 *
 * @param doc - Any document namespace (CPF, CNPJ, CNH...)
 *
 * The return type is spelled out so the published types work with zod 3 and 4.
 *
 * @example
 * const schema = z.object({ cpf: transformSchema(CPF), cnpj: transformSchema(CNPJ, { required: false }) })
 * schema.parse({ cpf: '529.982.247-25', cnpj: '' }).cpf.getValue() // '52998224725'
 */
export function transformSchema<K extends string, T extends string, Required extends boolean = true>(
  doc: DocumentNamespace<K, T>,
  { message = doc.message, requiredMessage = 'Campo obrigatório', required }: SchemaOptions<Required> = {}
): z.ZodType<Output<K, T, Required>> {
  const schema = z
    .preprocess((input) => schemaInput(input, doc.kind), z.string({ message }))
    .superRefine((raw, ctx) => {
      const blank = doc.normalize(raw) === ''
      if (blank && required !== false) ctx.addIssue({ code: 'custom', message: requiredMessage })
      if (!blank && !doc.isValid(raw)) ctx.addIssue({ code: 'custom', message })
    })
    .transform((raw) => doc.create(raw) as Output<K, T, Required>)

  // Cast: zod 4 does not need it. In zod 3 it makes z.input the document type, a limitation described in the README.
  return schema as z.ZodType<Output<K, T, Required>>
}

type SchemaFactory<K extends string, T extends string> = <Required extends boolean = true>(
  options?: SchemaOptions<Required>
) => z.ZodType<Output<K, T, Required>>

function schemaOf<K extends string, T extends string>(doc: DocumentNamespace<K, T>): SchemaFactory<K, T> {
  return (options) => transformSchema(doc, options)
}

/*
 * One schema per document, with the same names as the code copied by `npx br-vo add <doc> zod`.
 * Same parameters as transformSchema, without the document.
 */
export const cpfTransformSchema = /* @__PURE__ */ schemaOf(CPF)
export const cnpjTransformSchema = /* @__PURE__ */ schemaOf(CNPJ)
export const cnhTransformSchema = /* @__PURE__ */ schemaOf(CNH)
export const renavamTransformSchema = /* @__PURE__ */ schemaOf(RENAVAM)
export const pisTransformSchema = /* @__PURE__ */ schemaOf(PIS)
export const tituloTransformSchema = /* @__PURE__ */ schemaOf(TITULO)
export const cnsTransformSchema = /* @__PURE__ */ schemaOf(CNS)
export const cepTransformSchema = /* @__PURE__ */ schemaOf(CEP)
export const placaTransformSchema = /* @__PURE__ */ schemaOf(PLACA)
