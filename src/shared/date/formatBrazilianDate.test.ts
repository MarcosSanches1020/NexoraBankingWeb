import { describe, expect, it } from 'vitest'
import { formatBrazilianDate } from './formatBrazilianDate'

describe('formatBrazilianDate', () => {
  it('shows an ISO date as dd/mm/aaaa', () => {
    expect(formatBrazilianDate('1990-05-20')).toBe('20/05/1990')
  })

  it('keeps the calendar day, with no time zone shifting it to the day before', () => {
    expect(formatBrazilianDate('2000-01-01')).toBe('01/01/2000')
  })

  it.each(['20/05/1990', '1990-5-20', '1990-05-20T00:00:00Z', ''])('rejects "%s", which is not an ISO date', (value) => {
    expect(() => formatBrazilianDate(value)).toThrow(RangeError)
  })
})
