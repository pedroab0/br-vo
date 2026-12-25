/**
 * @fileoverview Zod schema that validates a raw string and transforms it into
 * the document's Value Object. Works with zod 3.23+ and 4.
 * @module br-vo/zod
 */
import { z } from 'zod'
import type { Document, DocumentVO, ValidDocumentVO } from './core'
import { isDocument, unwrap } from './core/unwrap'
import { CEP, CNH, CNPJ, CNS, CPF, PIS, PLACA, RENAVAM, TITULO } from './index'

/** A required schema always outputs a valid document; an optional one may output an empty one. */
type Output<K extends string, T extends string, NotRequired extends boolean> = NotRequired extends false
  ? ValidDocumentVO<K, T>
  : DocumentVO<K, T>

/**
 * Accepts a string or an existing Value Object of the same document (e.g. a form default).
 *
 * @param doc - Any document namespace (CPF, CNPJ, CNH...)
 * @param message - Error message when invalid (default: the document's, e.g. 'CPF inválido')
 * @param notRequired - When true, blank input ('', spaces, an unfilled mask, null, undefined)
 *   becomes `doc.empty()` instead of failing
 *
 * The return type is spelled out so the published types work with zod 3 and 4.
 *
 * @example
 * const schema = z.object({ cpf: transformSchema(CPF), cnpj: transformSchema(CNPJ, undefined, true) })
 * schema.parse({ cpf: '529.982.247-25', cnpj: '' }).cpf.getValue() // '52998224725'
 */
export function transformSchema<K extends string, T extends string, NotRequired extends boolean = false>(
  doc: Document<K, T>,
  message: string = doc.message,
  notRequired?: NotRequired
): z.ZodType<Output<K, T, NotRequired>> {
  const schema = z
    // Another document's Value Object is left as is, so z.string() rejects it.
    .preprocess((input) => (isDocument(input) && !doc.is(input) ? input : (unwrap(input) ?? '')), z.string())
    .superRefine((raw, ctx) => {
      const blank = doc.normalize(raw) === ''
      if (blank && !notRequired) ctx.addIssue({ code: 'custom', message: 'Campo obrigatório' })
      if (!blank && !doc.isValid(raw)) ctx.addIssue({ code: 'custom', message })
    })
    .transform((raw) => doc.create(raw) as Output<K, T, NotRequired>)

  // Cast: a zod 3 ZodType also states the input type, which is not the document.
  return schema as z.ZodType<Output<K, T, NotRequired>>
}

/*
 * One schema per document, with the same names as the code copied by `npx br-vo add <doc> zod`.
 * Same parameters as transformSchema, without the document.
 */
type SchemaFactory<K extends string, T extends string> = <NotRequired extends boolean = false>(
  message?: string,
  notRequired?: NotRequired
) => z.ZodType<Output<K, T, NotRequired>>

function schemaOf<K extends string, T extends string>(doc: Document<K, T>): SchemaFactory<K, T> {
  return (message, notRequired) => transformSchema(doc, message, notRequired)
}

export const cpfTransformSchema = /* @__PURE__ */ schemaOf(CPF)
export const cnpjTransformSchema = /* @__PURE__ */ schemaOf(CNPJ)
export const cnhTransformSchema = /* @__PURE__ */ schemaOf(CNH)
export const renavamTransformSchema = /* @__PURE__ */ schemaOf(RENAVAM)
export const pisTransformSchema = /* @__PURE__ */ schemaOf(PIS)
export const tituloTransformSchema = /* @__PURE__ */ schemaOf(TITULO)
export const cnsTransformSchema = /* @__PURE__ */ schemaOf(CNS)
export const cepTransformSchema = /* @__PURE__ */ schemaOf(CEP)
export const placaTransformSchema = /* @__PURE__ */ schemaOf(PLACA)
