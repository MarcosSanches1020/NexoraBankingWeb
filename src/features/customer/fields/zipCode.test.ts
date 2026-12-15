import { describe, expect, it } from 'vitest'
import { formatZipCode, isValidZipCode } from './zipCode'

describe('formatZipCode', () => {
  it.each([
    ['01310', '01310'],
    ['013101', '01310-1'],
    ['01310100', '01310-100'],
    ['013101009', '01310-100'],
  ])('masks "%s" as "%s"', (typed, masked) => {
    expect(formatZipCode(typed)).toBe(masked)
  })
})

describe('isValidZipCode', () => {
  it('accepts eight digits', () => {
    expect(isValidZipCode('01310100')).toBe(true)
  })

  it.each(['0131010', '013101001', '01310-10'])('rejects "%s"', (zipCode) => {
    expect(isValidZipCode(zipCode)).toBe(false)
  })
})
