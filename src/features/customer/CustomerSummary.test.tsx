import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { Customer } from './customer'
import { CustomerSummary } from './CustomerSummary'

const user = userEvent.setup({ delay: null })

const NO_BREAK_SPACE = ' '
const DETAILS_NAME = 'Dados cadastrados'
const FULL_CPF = '52998224725'

const ANA: Customer = {
  id: '6f1c2a3e-0000-4000-8000-000000000001',
  fullName: 'Ana Souza',
  email: 'cliente@exemplo.com',
  cpfMasked: '***.***.247-25',
  birthDate: '1990-05-20',
  phone: '+5511987654321',
  monthlyIncome: { amountCents: 500000, currency: 'BRL' },
  address: {
    zipCode: '01310100',
    street: 'Av. Paulista',
    number: '1000',
    complement: 'apto 12',
    district: 'Bela Vista',
    city: 'São Paulo',
    state: 'SP',
  },
  status: 'PENDING_KYC',
  createdAt: '2026-12-15T12:00:00Z',
}

function toggle() {
  return screen.getByRole('button', { name: DETAILS_NAME })
}

function registeredValue(label: string) {
  return screen.getByText(label, { selector: 'dt' }).nextElementSibling?.textContent
}

async function openDetailsOf(customer: Customer) {
  render(<CustomerSummary customer={customer} />)
  await user.click(toggle())
}

describe('CustomerSummary keyboard', () => {
  it('opens with the space key', async () => {
    render(<CustomerSummary customer={ANA} />)

    toggle().focus()
    await user.keyboard(' ')

    expect(toggle()).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('region', { name: DETAILS_NAME })).toBeVisible()
  })

  it('closes again from the keyboard', async () => {
    render(<CustomerSummary customer={ANA} />)

    toggle().focus()
    await user.keyboard('{Enter}')
    await user.keyboard('{Enter}')

    expect(toggle()).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('region', { name: DETAILS_NAME })).not.toBeInTheDocument()
  })

  it('keeps aria-controls pointing at an element that exists while collapsed', () => {
    render(<CustomerSummary customer={ANA} />)

    const controlledId = toggle().getAttribute('aria-controls')

    expect(controlledId).toBeTruthy()
    expect(document.getElementById(controlledId ?? '')).not.toBeNull()
  })

  it('is the only focusable element of the card', () => {
    const { container } = render(<CustomerSummary customer={ANA} />)

    const focusable = container.querySelectorAll('button, a[href], input, select, textarea, [tabindex]')

    expect(Array.from(focusable)).toEqual([toggle()])
  })
})

describe('CustomerSummary declared monthly income', () => {
  it.each([
    [0, `R$${NO_BREAK_SPACE}0,00`],
    [1, `R$${NO_BREAK_SPACE}0,01`],
    [10, `R$${NO_BREAK_SPACE}0,10`],
    [100, `R$${NO_BREAK_SPACE}1,00`],
    [123456789012345, `R$${NO_BREAK_SPACE}1.234.567.890.123,45`],
    [Number.MAX_SAFE_INTEGER, `R$${NO_BREAK_SPACE}90.071.992.547.409,91`],
  ])('shows %i cents as %s', async (amountCents, shown) => {
    await openDetailsOf({ ...ANA, monthlyIncome: { amountCents, currency: 'BRL' } })

    expect(registeredValue('Renda mensal declarada')).toBe(shown)
  })
})

describe('CustomerSummary CPF', () => {
  it('never renders a full CPF, even when the response carries one it should not', async () => {
    const leakingResponse = { ...ANA, cpf: FULL_CPF } as Customer

    await openDetailsOf(leakingResponse)

    expect(document.body.innerHTML).not.toMatch(/529\.?982\.?247-?25/)
    expect(registeredValue('CPF')).toBe('***.***.247-25')
  })
})
