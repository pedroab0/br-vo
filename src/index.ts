/**
 * @fileoverview br-vo: Value Objects for Brazilian documents.
 *
 * @example
 * import { CPF, CNPJ } from 'br-vo'
 * CPF.create('529.982.247-25').isValid() // true
 */
export { defineDocument } from './core'
export type { DocumentNamespace, DocumentSpec, DocumentVO, ValidDocumentVO } from './core'
export * from './documents/cpf'
export * from './documents/cnpj'
export * from './documents/cnh'
export * from './documents/renavam'
export * from './documents/pis'
export * from './documents/titulo'
export * from './documents/cns'
export * from './documents/cep'
export * from './documents/placa'
