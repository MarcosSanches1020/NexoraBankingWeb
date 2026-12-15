import { describe, expect, it } from 'vitest'
import { localToday } from './localToday'

describe('localToday', () => {
  it('formats the local calendar date as an ISO date, the format of the date input', () => {
    expect(localToday(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})
