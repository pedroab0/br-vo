/**
 * @fileoverview Zod integration: required and optional modes.
 */
import { z } from 'zod'
import { CNPJ, CPF, PLACA } from '../src'
import { transformSchema } from '../src/zod'

const issue = (r: { success: boolean; error?: z.ZodError }) => r.error?.issues[0]?.message

describe('transformSchema (required)', () => {
  const schema = transformSchema(CPF)

  it('transforms valid input into the Value Object', () => {
    const cpf = schema.parse('529.982.247-25')
    expect(CPF.is(cpf)).toBe(true)
    expect(cpf.getValue()).toBe('52998224725')
  })

  it('uses the document message, or a custom one', () => {
    expect(issue(schema.safeParse('123'))).toBe('CPF inválido')
    expect(issue(transformSchema(PLACA).safeParse('X'))).toBe('Placa inválida')
    expect(issue(transformSchema(CPF, 'Confira o CPF').safeParse('123'))).toBe('Confira o CPF')
  })

  it('requires a value', () => {
    for (const empty of ['', null, undefined]) {
      expect(issue(schema.safeParse(empty))).toBe('Campo obrigatório')
    }
  })

  it('works inside objects', () => {
    const form = z.object({ cpf: transformSchema(CPF), cnpj: transformSchema(CNPJ) })
    const data = form.parse({ cpf: '52998224725', cnpj: '12.ABC.345/01DE-35' })
    expect(data.cnpj.getType()).toBe('alphanumeric')
  })
})

describe('transformSchema (notRequired)', () => {
  const schema = transformSchema(CPF, undefined, true)

  it('maps empty values to CPF.empty()', () => {
    for (const empty of ['', null, undefined]) {
      const vo = schema.parse(empty)
      expect(vo.isEmpty()).toBe(true)
    }
  })

  it('still validates filled values', () => {
    expect(schema.parse('52998224725').isValid()).toBe(true)
    expect(issue(schema.safeParse('123'))).toBe('CPF inválido')
  })
})
