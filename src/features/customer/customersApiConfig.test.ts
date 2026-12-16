import { describe, expect, it } from 'vitest'
import { readCustomersApiUrl } from './customersApiConfig'

describe('readCustomersApiUrl', () => {
  it('takes the customers base URL from the environment', () => {
    expect(readCustomersApiUrl({ VITE_CUSTOMERS_API_URL: 'http://localhost:8101' })).toBe('http://localhost:8101')
  })

  it('drops a trailing slash so paths are not doubled', () => {
    expect(readCustomersApiUrl({ VITE_CUSTOMERS_API_URL: 'http://localhost:8101/' })).toBe('http://localhost:8101')
  })

  it.each([undefined, '', '  '])('fails loudly when the variable is %j', (value) => {
    expect(() => readCustomersApiUrl({ VITE_CUSTOMERS_API_URL: value })).toThrow('VITE_CUSTOMERS_API_URL')
  })
})
