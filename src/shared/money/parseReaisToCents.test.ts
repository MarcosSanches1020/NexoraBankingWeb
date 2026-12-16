import { describe, expect, it } from 'vitest'
import { parseReaisToCents } from './parseReaisToCents'

describe('parseReaisToCents', () => {
  it.each([
    ['5000', 500000],
    ['5000,00', 500000],
    ['5.000,00', 500000],
    ['1.234.567,89', 123456789],
    ['0,5', 50],
    ['0,05', 5],
    ['0,01', 1],
    ['0', 0],
    ['R$ 3.500,10', 350010],
    ['  42,90  ', 4290],
  ])('reads "%s" as %i cents', (typed, cents) => {
    expect(parseReaisToCents(typed)).toBe(cents)
  })

  it('reads 0,29 as exactly 29 cents, where multiplying the float 0.29 by 100 gives 28.999999999999996', () => {
    expect(parseReaisToCents('0,29')).toBe(29)
  })

  it('keeps every cent of the largest safe amount', () => {
    expect(parseReaisToCents('90.071.992.547.409,91')).toBe(Number.MAX_SAFE_INTEGER)
  })

  it('rejects one cent beyond the largest safe amount, where precision is already lost', () => {
    expect(parseReaisToCents('90071992547409,92')).toBeUndefined()
  })

  it.each([
    ['', 'empty'],
    ['   ', 'blank'],
    ['-10,00', 'negative'],
    ['10,001', 'more than two decimal places'],
    ['1.5', 'a dot as decimal separator'],
    ['1.50,00', 'thousands group with two digits'],
    ['10,', 'a comma without cents'],
    ['dez reais', 'words'],
    ['1e3', 'scientific notation'],
  ])('rejects "%s" (%s)', (typed) => {
    expect(parseReaisToCents(typed)).toBeUndefined()
  })
})
