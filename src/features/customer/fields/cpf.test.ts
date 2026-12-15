import { describe, expect, it } from 'vitest'
import { formatCpf, isValidCpf } from './cpf'

describe('formatCpf', () => {
  it.each([
    ['529', '529'],
    ['5299', '529.9'],
    ['5299822', '529.982.2'],
    ['529982247', '529.982.247'],
    ['5299822472', '529.982.247-2'],
    ['52998224725', '529.982.247-25'],
  ])('masks "%s" as "%s" while typing', (typed, masked) => {
    expect(formatCpf(typed)).toBe(masked)
  })

  it('ignores anything beyond the eleven digits', () => {
    expect(formatCpf('529982247251234')).toBe('529.982.247-25')
  })

  it('drops letters and symbols', () => {
    expect(formatCpf('529a.982-247 25')).toBe('529.982.247-25')
  })
})

describe('isValidCpf', () => {
  it.each(['52998224725', '11144477735', '12345678909'])('accepts %s, whose check digits match', (cpf) => {
    expect(isValidCpf(cpf)).toBe(true)
  })

  it('accepts a CPF whose check digit computes to zero', () => {
    expect(isValidCpf('10000000108')).toBe(true)
  })

  it.each(['52998224724', '52998224715'])('rejects %s, with a wrong check digit', (cpf) => {
    expect(isValidCpf(cpf)).toBe(false)
  })

  it.each(['00000000000', '11111111111', '99999999999'])('rejects %s, all the same digit', (cpf) => {
    expect(isValidCpf(cpf)).toBe(false)
  })

  it.each(['5299822472', '529982247250', '529.982.247-25', ''])('rejects "%s", not eleven digits only', (cpf) => {
    expect(isValidCpf(cpf)).toBe(false)
  })
})
