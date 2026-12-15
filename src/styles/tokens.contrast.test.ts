/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readColorToken } from '../test/colorTokens'
import { contrastRatio } from '../test/contrast'

// Vitest empties CSS imports, `?raw` included, so the stylesheet is read from disk.
const tokensStylesheet = readFileSync(join(import.meta.dirname, 'tokens.css'), 'utf-8')

const AA_NORMAL_TEXT = 4.5
const AA_NON_TEXT = 3

const color = (token: string) => readColorToken(tokensStylesheet, token)
const contrastBetween = (foreground: string, background: string) =>
  contrastRatio(color(foreground), color(background))

const BACKGROUNDS = ['--color-surface', '--color-surface-muted', '--color-surface-raised']

const TEXT_ON_EVERY_BACKGROUND = [
  '--color-text',
  '--color-text-muted',
  '--color-primary',
  '--color-danger',
  '--color-success',
  '--color-warning',
]

const CONTROLS_ON_EVERY_BACKGROUND = ['--color-primary', '--color-border-control', '--color-focus']

const pairsOf = (foregrounds: string[]) =>
  foregrounds.flatMap((foreground) => BACKGROUNDS.map((background) => [foreground, background]))

describe('design tokens contrast (WCAG 2.x AA)', () => {
  it.each(pairsOf(TEXT_ON_EVERY_BACKGROUND))('%s over %s reaches 4.5:1', (foreground, background) => {
    expect(contrastBetween(foreground, background)).toBeGreaterThanOrEqual(AA_NORMAL_TEXT)
  })

  it.each(pairsOf(CONTROLS_ON_EVERY_BACKGROUND))('%s against %s reaches 3:1', (control, background) => {
    expect(contrastBetween(control, background)).toBeGreaterThanOrEqual(AA_NON_TEXT)
  })

  it.each([
    ['--color-on-primary', '--color-primary'],
    ['--color-on-primary', '--color-primary-hover'],
    ['--color-text', '--color-secondary'],
  ])('button label %s over %s reaches 4.5:1', (label, button) => {
    expect(contrastBetween(label, button)).toBeGreaterThanOrEqual(AA_NORMAL_TEXT)
  })

  it('hover border --color-primary against the --color-secondary button reaches 3:1', () => {
    expect(contrastBetween('--color-primary', '--color-secondary')).toBeGreaterThanOrEqual(AA_NON_TEXT)
  })

  it.each(['--color-text', '--color-text-muted'])('running text %s never uses the neon accent', (textToken) => {
    expect(color(textToken)).not.toBe(color('--color-primary'))
  })
})
