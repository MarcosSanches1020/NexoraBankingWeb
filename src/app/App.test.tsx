import { render, screen } from '@testing-library/react'
import { User } from 'oidc-client-ts'
import { http, HttpResponse } from 'msw'
import { useAuth, type AuthContextProps } from 'react-oidc-context'
import { describe, expect, it, vi } from 'vitest'
import { createCustomersHandlers } from '../mocks/customersHandlers'
import { createCustomersApi } from '../features/customer/customersApi'
import { mswServer, TEST_CUSTOMERS_API_URL } from '../test/mswServer'
import { App } from './App'

vi.mock('react-oidc-context', () => ({ useAuth: vi.fn() }))

const customersApi = createCustomersApi(TEST_CUSTOMERS_API_URL)

function withAuth(state: Partial<AuthContextProps>) {
  vi.mocked(useAuth).mockReturnValue({
    isLoading: false,
    isAuthenticated: false,
    activeNavigator: undefined,
    user: null,
    error: undefined,
    ...state,
  } as AuthContextProps)
}

function signedIn(accessToken: string) {
  const user = new User({
    access_token: accessToken,
    token_type: 'Bearer',
    profile: { sub: 'subject-1', iss: 'https://identity.example', aud: 'test-web', exp: 0, iat: 0, email: 'ana@example.com' },
  })
  withAuth({ isAuthenticated: true, user })
}

describe('App', () => {
  it('shows the home page to a visitor who is not signed in', () => {
    withAuth({})

    render(<App customersApi={customersApi} />)

    expect(screen.getByRole('heading', { level: 1, name: 'Simples por fora. Rigoroso por dentro.' })).toBeInTheDocument()
  })

  it('asks the customers service about the signed-in user with the access token from the login', async () => {
    let authorization: string | null = null
    mswServer.use(
      http.get(`${TEST_CUSTOMERS_API_URL}/customers/me`, ({ request }) => {
        authorization = request.headers.get('Authorization')
        return new HttpResponse(null, { status: 404 })
      }),
    )
    signedIn('token-from-login')

    render(<App customersApi={customersApi} />)

    expect(await screen.findByRole('heading', { level: 1, name: 'Seus dados' })).toBeInTheDocument()
    expect(authorization).toBe('Bearer token-from-login')
  })

  it('keeps the header with Sair for the signed-in user', async () => {
    mswServer.use(...createCustomersHandlers(TEST_CUSTOMERS_API_URL))
    signedIn('token-from-login')

    render(<App customersApi={customersApi} />)

    await screen.findByRole('heading', { level: 1, name: 'Seus dados' })
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument()
  })
})
