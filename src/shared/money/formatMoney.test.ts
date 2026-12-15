import { describe, expect, it } from 'vitest'
import { formatMoney } from './formatMoney'

const NO_BREAK_SPACE = ' '

describe('formatMoney', () => {
  it('formats integer cents as Brazilian reais with thousands separator', () => {
    const formatted = formatMoney(123456, 'BRL')

    expect(formatted).toBe(`R$${NO_BREAK_SPACE}1.234,56`)
  })

  it('keeps cents below one real', () => {
    const formatted = formatMoney(5, 'BRL')

    expect(formatted).toBe(`R$${NO_BREAK_SPACE}0,05`)
  })

  it('shows zero without a minus sign', () => {
    const formatted = formatMoney(0, 'BRL')

    expect(formatted).toBe(`R$${NO_BREAK_SPACE}0,00`)
  })

  it('shows a negative amount with the minus sign', () => {
    const formatted = formatMoney(-1050, 'BRL')

    expect(formatted).toBe(`-R$${NO_BREAK_SPACE}10,50`)
  })

  it('keeps every digit of the largest safe amount, where a float division would round the cents', () => {
    const formatted = formatMoney(Number.MAX_SAFE_INTEGER, 'BRL')

    expect(formatted).toBe(`R$${NO_BREAK_SPACE}90.071.992.547.409,91`)
  })

  it('uses the symbol of the currency it receives', () => {
    const formatted = formatMoney(1000, 'USD')

    expect(formatted).toBe(`US$${NO_BREAK_SPACE}10,00`)
  })

  it('reads the amount in the minor unit of the currency, not always in hundredths', () => {
    const formatted = formatMoney(1500, 'JPY')

    expect(formatted).toBe(`JP¥${NO_BREAK_SPACE}1.500`)
  })

  it('rejects an amount that is not an integer', () => {
    expect(() => formatMoney(12.5, 'BRL')).toThrow(RangeError)
  })

  it('rejects an integer beyond the safe range, where precision is already lost', () => {
    expect(() => formatMoney(2 ** 53, 'BRL')).toThrow(RangeError)
  })

  it('rejects an unknown currency code', () => {
    expect(() => formatMoney(100, 'BRLL')).toThrow(RangeError)
  })
})
