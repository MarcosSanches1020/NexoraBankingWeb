import { describe, expect, it } from 'vitest'
import { contrastRatio } from './contrast'

describe('contrastRatio', () => {
  it('gives 21 for black against white, the maximum of the WCAG scale', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
  })

  it('gives 1 for a color against itself', () => {
    expect(contrastRatio('#25a9ca', '#25a9ca')).toBeCloseTo(1, 5)
  })

  it('does not depend on which color is the foreground', () => {
    expect(contrastRatio('#0a0b1f', '#eef3ff')).toBeCloseTo(contrastRatio('#eef3ff', '#0a0b1f'), 10)
  })

  it('matches the WCAG reference value for mid gray on white', () => {
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 2)
  })

  it('rejects a color that is not six-digit hex', () => {
    expect(() => contrastRatio('rgb(0 0 0)', '#ffffff')).toThrow('rgb(0 0 0)')
  })
})
