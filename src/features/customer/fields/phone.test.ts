import { describe, expect, it } from 'vitest'
import { formatE164MobilePhone, formatMobilePhone, isValidMobilePhone, toE164 } from './phone'

describe('formatMobilePhone', () => {
  it.each([
    ['11', '(11'],
    ['119', '(11) 9'],
    ['1198765', '(11) 98765'],
    ['11987654321', '(11) 98765-4321'],
    ['119876543210', '(11) 98765-4321'],
  ])('masks "%s" as "%s"', (typed, masked) => {
    expect(formatMobilePhone(typed)).toBe(masked)
  })
})

describe('isValidMobilePhone', () => {
  it('accepts area code plus a nine-digit mobile number starting with 9', () => {
    expect(isValidMobilePhone('11987654321')).toBe(true)
  })

  it.each([
    ['1187654321', 'a ten-digit landline'],
    ['11887654321', 'a number not starting with 9'],
    ['01987654321', 'an area code starting with 0'],
    ['10987654321', 'an area code containing 0'],
  ])('rejects %s (%s)', (digits) => {
    expect(isValidMobilePhone(digits)).toBe(false)
  })
})

describe('toE164', () => {
  it('prefixes the Brazilian country code', () => {
    expect(toE164('11987654321')).toBe('+5511987654321')
  })
})

describe('formatE164MobilePhone', () => {
  it('shows a Brazilian E.164 number the way it was typed', () => {
    expect(formatE164MobilePhone('+5511987654321')).toBe('(11) 98765-4321')
  })

  it('keeps a number from another country as it came', () => {
    expect(formatE164MobilePhone('+14155550123')).toBe('+14155550123')
  })
})
