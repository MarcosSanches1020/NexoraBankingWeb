import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { createCustomersHandlers, MOCK_CPF_IN_USE, problem, toCustomer } from '../../mocks/customersHandlers'
import { mswServer, TEST_CUSTOMERS_API_URL } from '../../test/mswServer'
import type { CustomerRegistration } from './customer'
import { CustomerPage } from './CustomerPage'
import { createCustomersApi } from './customersApi'

const user = userEvent.setup({ delay: null })

const MY_CUSTOMER_URL = `${TEST_CUSTOMERS_API_URL}/customers/me`
const CUSTOMERS_URL = `${TEST_CUSTOMERS_API_URL}/customers`

const ANA: CustomerRegistration = {
  fullName: 'Ana Souza',
  cpf: '52998224725',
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
}

function renderPage() {
  render(<CustomerPage api={createCustomersApi(TEST_CUSTOMERS_API_URL)} accessToken="access-token" email="ana@example.com" />)
}

async function openForm() {
  renderPage()
  return screen.findByRole('heading', { level: 1, name: 'Seus dados' })
}

async function fillForm(overrides: Partial<Record<string, string>> = {}) {
  const typed = {
    'Nome completo': 'Ana Souza',
    CPF: '52998224725',
    'Data de nascimento': '1990-05-20',
    Celular: '11987654321',
    'Renda mensal (R$)': '5.000,00',
    CEP: '01310100',
    Rua: 'Av. Paulista',
    Número: '1000',
    'Complemento (opcional)': 'apto 12',
    Bairro: 'Bela Vista',
    Cidade: 'São Paulo',
    ...overrides,
  }
  for (const [label, value] of Object.entries(typed)) {
    if (value) {
      await user.type(screen.getByLabelText(label), value)
    }
  }
  await user.selectOptions(screen.getByLabelText('UF'), 'SP')
}

function captureRegistration() {
  const captured: { body?: unknown } = {}
  mswServer.use(
    http.post(CUSTOMERS_URL, async ({ request }) => {
      captured.body = await request.json()
      return HttpResponse.json(toCustomer(captured.body as CustomerRegistration), { status: 201 })
    }),
  )
  return captured
}

function respondToRegistration(response: () => Response) {
  mswServer.use(http.post(CUSTOMERS_URL, response))
}

const submit = () => user.click(screen.getByRole('button', { name: 'Concluir cadastro' }))

beforeEach(() => mswServer.use(...createCustomersHandlers(TEST_CUSTOMERS_API_URL)))

describe('CustomerPage loading the signed-in user', () => {
  it('says it is loading while the customer is fetched', () => {
    renderPage()

    expect(screen.getByRole('status')).toHaveTextContent('Carregando seus dados…')
  })

  it('shows the Seus dados form to a user who is not a customer yet (404)', async () => {
    await openForm()

    expect(screen.getByRole('button', { name: 'Concluir cadastro' })).toBeEnabled()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows the email from the login as information, not as a field', async () => {
    await openForm()

    expect(screen.getByText('ana@example.com')).toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: /email/i })).not.toBeInTheDocument()
  })

  it('greets an existing customer by name with the masked CPF (200)', async () => {
    mswServer.use(http.get(MY_CUSTOMER_URL, () => HttpResponse.json(toCustomer(ANA))))

    renderPage()

    expect(await screen.findByRole('heading', { level: 1, name: 'Olá, Ana Souza' })).toBeInTheDocument()
    expect(screen.getByText('CPF ***.***.247-25')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Concluir cadastro' })).not.toBeInTheDocument()
  })

  it.each([
    ['401', () => problem(401, 'Unauthorized'), 'Sua sessão não é mais válida. Saia e entre novamente.'],
    [
      'a network failure',
      () => HttpResponse.error(),
      'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
    ],
    [
      '500',
      () => problem(500, 'Internal Server Error'),
      'O servidor respondeu com um erro inesperado (HTTP 500). Tente novamente mais tarde.',
    ],
  ])('shows an alert on %s instead of a blank screen', async (_, response, message) => {
    mswServer.use(http.get(MY_CUSTOMER_URL, response))

    renderPage()

    expect(await screen.findByRole('alert')).toHaveTextContent(message)
    expect(screen.queryByRole('button', { name: 'Concluir cadastro' })).not.toBeInTheDocument()
  })

  it('fetches again on Tentar novamente', async () => {
    mswServer.use(http.get(MY_CUSTOMER_URL, () => HttpResponse.error(), { once: true }))
    renderPage()

    await user.click(await screen.findByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Seus dados' })).toBeInTheDocument()
  })
})

describe('CustomerPage form fields', () => {
  it.each([
    ['CPF', '52998224725', '529.982.247-25'],
    ['Celular', '11987654321', '(11) 98765-4321'],
    ['CEP', '01310100', '01310-100'],
  ])('masks the %s while typing', async (label, typed, masked) => {
    await openForm()

    await user.type(screen.getByLabelText(label), typed)

    expect(screen.getByLabelText(label)).toHaveValue(masked)
  })

  it('offers every Brazilian state and nothing else as UF', async () => {
    await openForm()

    const states = within(screen.getByLabelText('UF'))
      .getAllByRole('option')
      .map((option) => option.getAttribute('value'))
      .filter(Boolean)

    expect(states).toHaveLength(27)
    expect(states).toContain('DF')
  })
})

describe('CustomerPage client-side validation', () => {
  it('marks every missing required field, links the message to it and sends nothing', async () => {
    let requests = 0
    mswServer.use(
      http.post(CUSTOMERS_URL, () => {
        requests += 1
        return problem(500, 'Internal Server Error')
      }),
    )
    await openForm()

    await submit()

    const name = screen.getByLabelText('Nome completo')
    expect(name).toHaveAttribute('aria-invalid', 'true')
    expect(name).toHaveAccessibleDescription('Informe o nome completo.')
    expect(screen.getByLabelText('UF')).toHaveAccessibleDescription('Escolha a UF.')
    expect(screen.getByLabelText('Complemento (opcional)')).not.toHaveAttribute('aria-invalid')
    expect(requests).toBe(0)
  })

  it('moves the focus to the first field with an error', async () => {
    await openForm()
    await fillForm({ CPF: '52998224724' })

    await submit()

    const cpf = screen.getByLabelText('CPF')
    expect(cpf).toHaveFocus()
    expect(cpf).toHaveAccessibleDescription('CPF inválido. Confira os números.')
  })

  it('rejects an income that is not an amount in reais', async () => {
    await openForm()
    await fillForm({ 'Renda mensal (R$)': '10,001' })

    await submit()

    expect(screen.getByLabelText('Renda mensal (R$)')).toHaveAccessibleDescription(
      'Informe a renda em reais, por exemplo 3.500,00.',
    )
  })
})

describe('CustomerPage registration', () => {
  it('sends the contract body: CPF and CEP as digits, phone in E.164 and income in cents', async () => {
    const captured = captureRegistration()
    await openForm()
    await fillForm()

    await submit()

    await screen.findByRole('heading', { level: 1, name: 'Olá, Ana Souza' })
    expect(captured.body).toEqual(ANA)
  })

  it('converts the typed reais to cents without rounding', async () => {
    const captured = captureRegistration()
    await openForm()
    await fillForm({ 'Renda mensal (R$)': '1.234,29' })

    await submit()

    await screen.findByRole('heading', { level: 1, name: 'Olá, Ana Souza' })
    expect(captured.body).toMatchObject({ monthlyIncome: { amountCents: 123429, currency: 'BRL' } })
  })

  it('shows the summary after 201', async () => {
    await openForm()
    await fillForm()

    await submit()

    expect(await screen.findByRole('heading', { level: 1, name: 'Olá, Ana Souza' })).toBeInTheDocument()
    expect(screen.getByText('CPF ***.***.247-25')).toBeInTheDocument()
  })

  it('puts each 400 error on its field and focuses the first one', async () => {
    respondToRegistration(() =>
      problem(400, 'Bad Request', {
        errors: [
          { field: 'address.zipCode', message: 'CEP não encontrado.' },
          { field: 'monthlyIncome.amountCents', message: 'Renda acima do permitido.' },
        ],
      }),
    )
    await openForm()
    await fillForm()

    await submit()

    const income = screen.getByLabelText('Renda mensal (R$)')
    expect(await screen.findByText('CEP não encontrado.')).toBeInTheDocument()
    expect(screen.getByLabelText('CEP')).toHaveAccessibleDescription('CEP não encontrado.')
    expect(income).toHaveAccessibleDescription('Renda acima do permitido.')
    expect(income).toHaveFocus()
  })

  it('shows a 400 error for a field the form does not have as an alert, so it is not lost', async () => {
    respondToRegistration(() => problem(400, 'Bad Request', { errors: [{ field: 'email', message: 'Email inválido.' }] }))
    await openForm()
    await fillForm()

    await submit()

    expect(await screen.findByRole('alert')).toHaveTextContent('Email inválido.')
  })

  it('tells a user already registered to reload (409 CUSTOMER_ALREADY_REGISTERED)', async () => {
    respondToRegistration(() => problem(409, 'Conflict', { code: 'CUSTOMER_ALREADY_REGISTERED' }))
    await openForm()
    await fillForm()

    await submit()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Você já tem cadastro. Recarregue a página para ver seus dados.',
    )
  })

  it('does not reveal whether the CPF or the email is in use (409 DOCUMENT_OR_EMAIL_IN_USE)', async () => {
    await openForm()
    await fillForm({ CPF: MOCK_CPF_IN_USE })

    await submit()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Não foi possível concluir o cadastro com os dados informados.')
    expect(alert.textContent).not.toMatch(/CPF|email/i)
  })

  it.each([
    ['401', () => problem(401, 'Unauthorized'), 'Sua sessão não é mais válida. Saia e entre novamente.'],
    [
      'a network failure',
      () => HttpResponse.error(),
      'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
    ],
  ])('shows an alert on %s and keeps what was typed', async (_, response, message) => {
    respondToRegistration(response)
    await openForm()
    await fillForm()

    await submit()

    expect(await screen.findByRole('alert')).toHaveTextContent(message)
    expect(screen.getByLabelText('Nome completo')).toHaveValue('Ana Souza')
  })
})

describe('CustomerPage registered data', () => {
  const NO_BREAK_SPACE = ' '
  const DETAILS_NAME = 'Dados cadastrados'

  async function showSummaryOf(registration: CustomerRegistration) {
    mswServer.use(http.get(MY_CUSTOMER_URL, () => HttpResponse.json(toCustomer(registration))))
    renderPage()
    return screen.findByRole('button', { name: DETAILS_NAME })
  }

  async function openDetailsOf(registration: CustomerRegistration) {
    await user.click(await showSummaryOf(registration))
  }

  function registeredValue(label: string) {
    return screen.getByText(label, { selector: 'dt' }).nextElementSibling?.textContent
  }

  it('starts with the registered data collapsed', async () => {
    const toggle = await showSummaryOf(ANA)

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('region', { name: DETAILS_NAME })).not.toBeInTheDocument()
  })

  it('opens the registered data on click and closes it on a second click', async () => {
    const toggle = await showSummaryOf(ANA)

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('region', { name: DETAILS_NAME })).toBeVisible()

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('region', { name: DETAILS_NAME })).not.toBeInTheDocument()
  })

  it('opens from the keyboard', async () => {
    const toggle = await showSummaryOf(ANA)

    await user.tab()
    await user.keyboard('{Enter}')

    expect(toggle).toHaveFocus()
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })

  it('points the toggle at the region it opens', async () => {
    const toggle = await showSummaryOf(ANA)

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-controls', screen.getByRole('region', { name: DETAILS_NAME }).id)
  })

  it('shows the declared monthly income in reais, from the cents', async () => {
    await openDetailsOf({ ...ANA, monthlyIncome: { amountCents: 123429, currency: 'BRL' } })

    expect(registeredValue('Renda mensal declarada')).toBe(`R$${NO_BREAK_SPACE}1.234,29`)
  })

  it.each([
    ['Nome completo', 'Ana Souza'],
    ['Email', 'cliente@exemplo.com'],
    ['CPF', '***.***.247-25'],
    ['Data de nascimento', '20/05/1990'],
    ['Celular', '(11) 98765-4321'],
    ['CEP', '01310-100'],
    ['Rua', 'Av. Paulista'],
    ['Número', '1000'],
    ['Complemento', 'apto 12'],
    ['Bairro', 'Bela Vista'],
    ['Cidade', 'São Paulo'],
    ['UF', 'SP'],
  ])('shows %s as %s', async (label, shown) => {
    await openDetailsOf(ANA)

    expect(registeredValue(label)).toBe(shown)
  })

  it('never shows the full CPF', async () => {
    await openDetailsOf(ANA)

    expect(document.body.textContent).not.toMatch(/529\.?982\.?247-?25/)
  })

  it.each([
    ['empty', ''],
    ['blank', '   '],
    ['absent', undefined],
  ])('leaves out the complement when it is %s', async (_, complement) => {
    await openDetailsOf({ ...ANA, address: { ...ANA.address, complement } })

    expect(screen.queryByText('Complemento', { selector: 'dt' })).not.toBeInTheDocument()
    expect(registeredValue('Bairro')).toBe('Bela Vista')
  })
})
