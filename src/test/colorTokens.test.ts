import { describe, expect, it } from 'vitest'
import { readColorToken } from './colorTokens'

const STYLESHEET = `
:root {
  --color-surface: #0A0B1F;
  --color-text: #eef3ff;
  --space-md: 1rem;
}
`

describe('readColorToken', () => {
  it('returns the hex value of a declared color token in lower case', () => {
    expect(readColorToken(STYLESHEET, '--color-surface')).toBe('#0a0b1f')
  })

  it('fails loudly when the token is not declared', () => {
    expect(() => readColorToken(STYLESHEET, '--color-missing')).toThrow('--color-missing')
  })

  it('fails loudly when the token is not a hex color', () => {
    expect(() => readColorToken(STYLESHEET, '--space-md')).toThrow('--space-md')
  })
})
