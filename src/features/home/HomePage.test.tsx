import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { HomePage } from './HomePage'

describe('HomePage', () => {
  it('shows the bank name as the main heading', () => {
    render(<HomePage />)

    expect(screen.getByRole('heading', { level: 1, name: 'NexoraBanking' })).toBeInTheDocument()
  })

  it('shows the brand logo', () => {
    render(<HomePage />)

    expect(screen.getByRole('img', { name: 'Logotipo do NexoraBanking' })).toHaveAttribute(
      'src',
      expect.stringContaining('nexora-logo'),
    )
  })
})
