/**
 * @fileoverview Behavior shared by every document, exercised through a few of them.
 */
import { describe, expect, it } from 'vitest'
import { CNPJ, CPF, PIS, PLACA, RENAVAM, defineDocument, type ValidCPF } from '../src'
import { DOCUMENT_BRAND, applyMask, normalize } from '../src/core'

describe('Value Object', () => {
  const cpf = CPF.create('529.982.247-25')

  it('exposes normalized value, state and serialization', () => {
    expect(cpf.value).toBe('52998224725')
    expect(cpf.getValue()).toBe('52998224725')
    expect(cpf.valid).toBe(true)
    expect(cpf.isValid()).toBe(true)
    expect(cpf.isEmpty()).toBe(false)
    expect(String(cpf)).toBe('529.982.247-25')
    expect(JSON.stringify({ cpf })).toBe('{"cpf":"52998224725"}')
  })

  it('is frozen and branded with its kind', () => {
    expect(Object.isFrozen(cpf)).toBe(true)
    expect(cpf.kind).toBe('cpf')
    expect(Object.getOwnPropertyDescriptor(cpf, DOCUMENT_BRAND)?.value).toBe('cpf')
    expect(DOCUMENT_BRAND).toBe(Symbol.for('@br-vo/document')) // shared by the ESM and CJS builds and the generated code
    expect(Object.isFrozen(CPF)).toBe(true)
  })

  it('compares by value and by kind', () => {
    expect(cpf.equals(CPF.create('52998224725'))).toBe(true)
    expect(cpf.equals(CPF.create('11144477735'))).toBe(false)
    const fake = Object.freeze({ ...CNPJ.create('52998224725'), value: '52998224725' })
    expect(cpf.equals(fake as any)).toBe(false)
  })

  it('isValid() narrows to ValidCPF, which empty and invalid documents do not satisfy', () => {
    const pay = (valid: ValidCPF): 'numeric' => valid.getType()
    const input = CPF.create('529.982.247-25')
    // @ts-expect-error not checked yet
    pay(input)
    // @ts-expect-error an empty CPF is never valid
    pay(CPF.empty())
    if (!input.isValid()) throw new Error('unreachable')
    expect(pay(input)).toBe('numeric')

    const paid = [CPF.create('52998224725'), CPF.empty()].flatMap((cpf) => (cpf.valid ? [pay(cpf)] : []))
    const again = [CPF.create('52998224725'), CPF.empty()].flatMap((cpf) => (cpf.type === 'invalid' ? [] : [pay(cpf)]))
    const other = CPF.empty()
    const invalid: 'invalid' = other.isValid() ? 'invalid' : other.type
    expect([paid, again, invalid]).toEqual([['numeric'], ['numeric'], 'invalid'])
  })

  it('keeps invalid input normalized but unformatted', () => {
    const bad = CPF.create('123.456')
    expect(bad.value).toBe('123456')
    expect(bad.isValid()).toBe(false)
    expect(bad.getFormatted()).toBe('')
    expect(bad.toString()).toBe('')
  })
})

describe('namespace', () => {
  it('empty() and create("") are empty and invalid', () => {
    for (const vo of [CPF.empty(), CPF.create('')]) {
      expect(vo.isEmpty()).toBe(true)
      expect(vo.isValid()).toBe(false)
      expect(vo.getType()).toBe('invalid')
    }
  })

  it('is() narrows by kind', () => {
    expect(CPF.is(CPF.create('52998224725'))).toBe(true)
    expect(CPF.is(CNPJ.create('11222333000181'))).toBe(false)
    expect(CPF.is(null)).toBe(false)
    expect(CPF.is('52998224725')).toBe(false)
    expect(CPF.is({ value: '52998224725' })).toBe(false)
  })

  it('is() rejects an object that only inherits from a Value Object', () => {
    const cpf = CPF.create('52998224725')
    const heir = Object.create(CPF.empty(), { value: { value: cpf.value, writable: true, enumerable: true } })
    expect(CPF.is(heir)).toBe(false)
    expect(cpf.equals(heir)).toBe(false)
  })

  it('fromUnknown() reuses VOs and converts everything else', () => {
    const vo = CPF.create('52998224725')
    expect(CPF.fromUnknown(vo)).toBe(vo)
    expect(CPF.fromUnknown('529.982.247-25').isValid()).toBe(true)
    expect(CPF.fromUnknown(52998224725).isValid()).toBe(true)
    expect(CPF.fromUnknown(null).isEmpty()).toBe(true)
    expect(CPF.fromUnknown(undefined).isEmpty()).toBe(true)
  })

  it('fromUnknown() never turns one document into another, not even through a copy', () => {
    const renavam = RENAVAM.create('63977168580')
    expect(PIS.isValid(renavam.value)).toBe(true) // same check digit rule
    for (const input of [renavam, { ...renavam }, Object.fromEntries(Object.entries(renavam)), Object.create(renavam)]) {
      expect(PIS.fromUnknown(input).isEmpty()).toBe(true)
      expect(RENAVAM.fromUnknown(input).value).toBe(renavam.value)
    }
  })

  it('does not take a changed copy for a Value Object', () => {
    const copy = { ...CPF.create('52998224725'), value: '111' }
    expect(CPF.is(copy)).toBe(false)
    expect(CPF.create('111').equals(copy)).toBe(false)
    expect([CPF.fromUnknown(copy).value, CPF.fromUnknown(copy).valid]).toEqual(['111', false])
    expect(CPF.fromUnknown({ ...CPF.create('52998224725') }).valid).toBe(true)
  })

  it('fromUnknown() only reads strings, whole numbers and Value Objects', () => {
    expect(CPF.fromUnknown(52998224725n).value).toBe('52998224725')
    const throws = () => { throw new Error('toJSON') }
    for (const junk of [new Date(0), { toJSON: throws }, { value: '52998224725' }, 529982247.25, -52998224725, NaN, true, {}, { toJSON: 1 }, ['52998224725'], Object.create(null), Symbol('x')]) {
      expect(CPF.fromUnknown(junk).isEmpty()).toBe(true)
    }
  })

  it('completes leading zeros only where the document allows it and only when valid', () => {
    expect(RENAVAM.create('566335816').value).toBe('00566335816')
    expect(RENAVAM.format('566335816')).toBe('00566335816')
    expect(RENAVAM.create('566335817').value).toBe('566335817')
    expect(RENAVAM.create('566335816').equals(RENAVAM.create('00566335816'))).toBe(true)
    // 012.345.678-90 is a valid CPF, but a CPF is never completed.
    expect(CPF.isValid('01234567890')).toBe(true)
    expect(CPF.isValid('1234567890')).toBe(false)
  })

  it('format() masks complete values, truncates long ones, keeps short ones', () => {
    expect(CPF.format('52998224725')).toBe('529.982.247-25')
    expect(CPF.format('5299822472599')).toBe('529.982.247-25')
    expect(CPF.format('5299')).toBe('5299')
    expect(CPF.format('')).toBe('')
    expect(CPF.format('   ')).toBe('')
  })

  it('format() returns what does not have the characters of the document as it came', () => {
    const cases: [{ format(v: string): string }, string][] = [
      [CPF, 'ABCDEFGHIJK'], [CPF, 'a12345678901'], [CPF, 'CPF 12345678901'], [CPF, '5299822472é'],
      [CNPJ, '12ABC34501DEXY'], [PLACA, '1234567'], [PLACA, 'ABC12D3'],
    ]
    for (const [doc, input] of cases) expect(doc.format(input)).toBe(input)
    expect(CPF.format(123 as any)).toBe('123')
    expect(CPF.format(null as any)).toBe('')
  })

  it('isFormatted() checks the mask only', () => {
    expect(CPF.isFormatted('529.982.247-25')).toBe(true)
    expect(CPF.isFormatted('111.111.111-11')).toBe(true)
    expect(CPF.isFormatted('52998224725')).toBe(false)
    expect(CPF.isFormatted('529.982.247')).toBe(false)
    expect(CPF.isFormatted('')).toBe(false)
    expect(CPF.isFormatted('ABC.DEF.GHI-JK')).toBe(false)
    expect(CNPJ.isFormatted('12.abc.345/01de-35')).toBe(true)
    expect(PLACA.isFormatted('abc-1234')).toBe(true)
    expect(PLACA.isFormatted('BRA2E19')).toBe(true)
    for (const input of ['1234567', 'AAAAAAA', 'ABC-12D3', 'ABC-12AB', 'BRA-2E19']) expect([input, PLACA.isFormatted(input)]).toEqual([input, false])
    expect(CNPJ.isFormatted('12.ABC.345/01DE-XY')).toBe(false)
    expect(RENAVAM.isFormatted(63977168580 as any)).toBe(false)
  })

  it('takes linear time on long hostile input', () => {
    const start = performance.now()
    for (const text of ['.'.repeat(3e5) + '1', '1'.repeat(3e5) + '.', '1.'.repeat(15e4)]) CPF.create(text)
    expect(performance.now() - start).toBeLessThan(1000) // about 10 ms; quadratic code takes many seconds
  })

  it('normalize() strips everything but letters and digits', () => {
    expect(CPF.normalize('  529.982.247-25 ')).toBe('52998224725')
    expect(normalize('12.abc.345/01de-35')).toBe('12ABC34501DE35')
    expect(normalize('')).toBe('')
    expect(normalize('529.982.247–25\u00a0')).toBe('52998224725') // dash and space pasted from a text editor
  })

  it('normalize() keeps accented letters and other digits, so they make the value invalid like any letter', () => {
    expect(normalize('ç-ã')).toBe('çã')
    for (const extra of ['a', 'é', 'e\u0301', 'ß', 'я', '１', '½']) expect([extra, CPF.isValid(`52998224725${extra}`)]).toEqual([extra, false])
    expect(PLACA.isValid('ßC1234')).toBe(false) // 'ß' must not become 'SS'
    expect(CNPJ.maskInput('12.aé')).toBe('12.A')
  })
})

describe('defineDocument', () => {
  it('builds a namespace from a spec', () => {
    const TWO = defineDocument({
      kind: 'two',
      message: 'inválido',
      length: 2,
      mask: '#-#',
      pattern: /^\d{2}$/,
      validate: (v) => (v === '42' ? 'answer' : 'invalid'),
    })
    expect(TWO.create('4-2').getFormatted()).toBe('4-2')
    expect(TWO.create('42').getType()).toBe('answer')
    expect(TWO.isValid('43')).toBe(false)
  })

  it('never hides an error of the rules', () => {
    const validate = () => { throw new Error('bug in the rules') }
    const TAG = defineDocument({ kind: 'tag', message: 'inválido', length: 2, mask: '##', pattern: /^\d{2}$/, validate })
    expect(() => TAG.create('42')).toThrow('bug in the rules')
    expect(() => TAG.fromUnknown('42')).toThrow('bug in the rules')
  })

  it('only validates values that match the pattern', () => {
    const TAG = defineDocument({ kind: 'tag', message: 'inválido', length: 3, mask: '(###)', pattern: /^[A-Z]\d{2}$/, alphanumeric: true, validate: () => 'tag' })
    expect(TAG.isValid('a12')).toBe(true)
    expect(TAG.isValid('123')).toBe(false)
    expect(TAG.create('A123').isValid()).toBe(false)
  })

  it('writes the literals at the end of the mask in complete values, not while typing', () => {
    const TAG = defineDocument({ kind: 'tag', message: 'inválido', length: 3, mask: '(###)', pattern: /^\d{3}$/, validate: () => 'tag' })
    expect(TAG.format('123')).toBe('(123)')
    expect(TAG.create('123').getFormatted()).toBe('(123)')
    expect(TAG.isFormatted('(123)')).toBe(true)
    expect(TAG.maskInput('123')).toBe('(123') // with the ')', backspace would never delete the 3
  })

  it('never completes an empty value', () => {
    const TAG = defineDocument({ kind: 'tag', message: 'inválido', length: 3, minLength: 0, mask: '###', pattern: /^\d{3}$/, validate: () => 'tag' })
    expect([TAG.isValid(''), TAG.create('').isEmpty(), TAG.isValid('1')]).toEqual([false, true, true])
  })

  it('applyMask() writes literals only between characters', () => {
    expect(applyMask('##.##', '12')).toBe('12')
    expect(applyMask('##.##', '123')).toBe('12.3')
    expect(applyMask('##.##', '')).toBe('')
  })
})
