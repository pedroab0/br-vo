/**
 * @fileoverview Zod integration: required and optional modes.
 */
import { z } from 'zod'
import { describe, expect, it } from 'vitest'
import { CNPJ, CPF, PIS, PLACA, RENAVAM, type CPFValueObject, type ValidCPF } from '../src'
import { cpfTransformSchema, transformSchema } from '../src/zod'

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
    expect(issue(transformSchema(CPF, { message: 'Confira o CPF' }).safeParse('123'))).toBe('Confira o CPF')
  })

  it('requires a value, with a single error', () => {
    for (const blank of ['', '   ', '___.___.___-__', null, undefined]) {
      expect(schema.safeParse(blank).error?.issues.map((i) => i.message)).toEqual(['Campo obrigatório'])
    }
  })

  it('uses a custom message for a blank field, apart from the one for an invalid value', () => {
    const custom = cpfTransformSchema({ message: 'Invalid CPF', requiredMessage: 'Required' })
    expect(['', '   ', null, '123', 123].map((input) => issue(custom.safeParse(input)))).toEqual(['Required', 'Required', 'Required', 'Invalid CPF', 'Invalid CPF'])
  })

  it('uses the document message for what is not a string', () => {
    for (const input of [123, {}, [], CNPJ.empty()]) expect(schema.safeParse(input).error?.issues.map((i) => i.message)).toEqual(['CPF inválido'])
  })

  it('outputs ValidCPF, unless the field is optional', () => {
    const valid: ValidCPF = cpfTransformSchema().parse('52998224725')
    const alsoValid: ValidCPF = cpfTransformSchema({ message: 'Confira' }).parse('52998224725')
    const optional: CPFValueObject = cpfTransformSchema({ required: false }).parse('')
    // @ts-expect-error an optional field may be empty
    const wrong: ValidCPF = optional
    expect([valid.getType(), alsoValid.getType(), wrong.isEmpty()]).toEqual(['numeric', 'numeric', true])
  })

  it('works inside objects', () => {
    const form = z.object({ cpf: transformSchema(CPF), cnpj: transformSchema(CNPJ) })
    const data = form.parse({ cpf: '52998224725', cnpj: '12.ABC.345/01DE-35' })
    expect(data.cnpj.getType()).toBe('alphanumeric')
  })
})

describe('transformSchema (not required)', () => {
  const schema = transformSchema(CPF, { required: false })

  it('maps empty values to CPF.empty()', () => {
    for (const blank of ['', '   ', '___.___.___-__', null, undefined]) {
      const vo = schema.parse(blank)
      expect(vo.isEmpty()).toBe(true)
    }
  })

  it('still validates filled values', () => {
    expect(schema.parse('52998224725').isValid()).toBe(true)
    expect(issue(schema.safeParse('123'))).toBe('CPF inválido')
    expect(issue(schema.safeParse('ééé'))).toBe('CPF inválido')
  })
})

describe.each([true, false])('Value Object input (required: %s)', (required) => {
  const schema = transformSchema(CPF, { required })

  it('accepts a valid one and rejects an invalid one', () => {
    expect(schema.parse(CPF.create('52998224725')).value).toBe('52998224725')
    expect(issue(schema.safeParse(CPF.create('52998224724')))).toBe('CPF inválido')
  })

  it('treats CPF.empty() like an empty string', () => {
    expect(schema.safeParse(CPF.empty()).success).toBe(!required)
  })

  it('accepts a copy without the brand, as React Hook Form makes of default values', () => {
    const copy = (vo: CPFValueObject) => Object.fromEntries(Object.entries(vo))
    expect(CPF.is(copy(CPF.empty()))).toBe(false)
    expect(schema.parse(copy(CPF.create('52998224725'))).value).toBe('52998224725')
    expect(schema.safeParse(copy(CPF.empty())).success).toBe(!required)
    expect(issue(schema.safeParse(copy(CPF.create('123'))))).toBe('CPF inválido')
  })

  it('rejects the Value Object of another document, even when the number would be valid', () => {
    const renavam = RENAVAM.create('63977168580')
    expect(PIS.isValid(renavam.value)).toBe(true)
    for (const input of [renavam, Object.fromEntries(Object.entries(renavam)), Object.create(renavam)]) {
      expect(transformSchema(PIS, { required }).safeParse(input).success).toBe(false)
    }
    expect(schema.safeParse(CNPJ.empty()).success).toBe(false)
  })

  it('rejects anything else that is not a string', () => {
    const stranger = { value: '52998224725', toJSON: () => '52998224725' } // a Value Object of the user's own
    for (const input of [52998224725, ['52998224725'], {}, { toJSON: 1 }, new Date(0), stranger]) {
      expect(schema.safeParse(input).success).toBe(false)
    }
  })
})
