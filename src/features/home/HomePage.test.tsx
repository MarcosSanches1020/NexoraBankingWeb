import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { User } from 'oidc-client-ts'
import { useAuth, type AuthContextProps } from 'react-oidc-context'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HomePage } from './HomePage'

vi.mock('react-oidc-context', () => ({ useAuth: vi.fn() }))

const signinRedirect = vi.fn()
const signoutRedirect = vi.fn()

function withAuth(state: Partial<AuthContextProps>) {
  vi.mocked(useAuth).mockReturnValue({
    isLoading: false,
    isAuthenticated: false,
    activeNavigator: undefined,
    user: null,
    error: undefined,
    signinRedirect,
    signoutRedirect,
    ...state,
  } as AuthContextProps)
}

function signedInAs(email: string | undefined): Partial<AuthContextProps> {
  const user = new User({
    access_token: 'access-token',
    token_type: 'Bearer',
    profile: { sub: 'subject-1', iss: 'https://identity.example', aud: 'test-web', exp: 0, iat: 0, email },
  })
  return { isAuthenticated: true, user }
}

const APPROVED_TEXTS = [
  'Simples por fora. Rigoroso por dentro.',
  'Um banco digital de estudo, construído com as práticas de um banco de verdade.',
  'Dados protegidos',
  'Seu CPF é guardado criptografado, nunca em texto aberto.',
  'Cada centavo registrado',
  'O saldo é calculado a partir de cada movimentação, não digitado.',
  'Histórico preservado',
  'Alterações nos seus dados ficam registradas, sem apagar o passado.',
  'Acesso seguro',
  'Login com padrões abertos de mercado (OAuth 2 e OpenID Connect).',
  'NexoraBanking é um projeto de estudo e portfólio. Não é uma instituição financeira e não oferece produtos financeiros reais.',
]

beforeEach(() => {
  signinRedirect.mockReset()
  signoutRedirect.mockReset()
})

describe('HomePage signed out', () => {
  beforeEach(() => withAuth({}))

  it('shows the approved tagline as the main heading', () => {
    render(<HomePage />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Simples por fora. Rigoroso por dentro.' }),
    ).toBeInTheDocument()
  })

  it.each(APPROVED_TEXTS)('shows the approved text "%s"', (text) => {
    render(<HomePage />)

    expect(screen.getByText(text)).toBeInTheDocument()
  })

  it('shows the four pillars as headings', () => {
    render(<HomePage />)

    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
      'Dados protegidos',
      'Cada centavo registrado',
      'Histórico preservado',
      'Acesso seguro',
    ])
  })

  it('makes no regulatory or guarantee claim', () => {
    const { container } = render(<HomePage />)

    expect(container.textContent).not.toMatch(/FGC|Banco Central|regula|garant/i)
  })

  it('shows the brand logo', () => {
    render(<HomePage />)

    expect(screen.getByRole('img', { name: 'Logotipo do NexoraBanking' })).toHaveAttribute(
      'src',
      expect.stringContaining('nexora-logo'),
    )
  })

  it('offers Entrar and Criar conta, and no Sair', () => {
    render(<HomePage />)

    expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Criar conta' })).toBeEnabled()
    expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument()
  })

  it('sends Entrar to the identity provider login', async () => {
    render(<HomePage />)

    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(signinRedirect).toHaveBeenCalledExactlyOnceWith()
  })

  it('sends Criar conta to the identity provider registration form', async () => {
    render(<HomePage />)

    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))

    expect(signinRedirect).toHaveBeenCalledExactlyOnceWith({ prompt: 'create' })
  })

  it('reaches Entrar and Criar conta with the keyboard', async () => {
    render(<HomePage />)

    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Entrar' })).toHaveFocus()

    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Criar conta' })).toHaveFocus()

    await userEvent.keyboard('{Enter}')
    expect(signinRedirect).toHaveBeenCalledExactlyOnceWith({ prompt: 'create' })
  })
})

describe('HomePage while the login is in progress', () => {
  it('disables the buttons while the session is being restored', () => {
    withAuth({ isLoading: true })

    render(<HomePage />)

    expect(screen.getByRole('button', { name: 'Entrar' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Criar conta' })).toBeDisabled()
  })

  it('disables the buttons while redirecting to the identity provider', () => {
    withAuth({ activeNavigator: 'signinRedirect' })

    render(<HomePage />)

    expect(screen.getByRole('button', { name: 'Entrar' })).toBeDisabled()
  })
})

describe('HomePage signed in', () => {
  it('greets the user by the email from the token and offers Sair', () => {
    withAuth(signedInAs('ana@example.com'))

    render(<HomePage />)

    expect(screen.getByText('Olá, ana@example.com')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sair' })).toBeEnabled()
    expect(screen.queryByRole('button', { name: 'Entrar' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Criar conta' })).not.toBeInTheDocument()
  })

  it('ends the session at the identity provider on Sair', async () => {
    withAuth(signedInAs('ana@example.com'))
    render(<HomePage />)

    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))

    expect(signoutRedirect).toHaveBeenCalledOnce()
  })

  it('reports a token without email instead of greeting nobody', () => {
    withAuth(signedInAs(undefined))

    render(<HomePage />)

    expect(screen.getByRole('alert')).toHaveTextContent('O login não trouxe o email da conta.')
    expect(screen.queryByText(/^Olá,/)).not.toBeInTheDocument()
  })
})

describe('HomePage when the login fails', () => {
  it('shows the error so the failure is visible', () => {
    withAuth({ error: { name: 'ErrorResponse', message: 'access_denied', source: 'signinCallback' } })

    render(<HomePage />)

    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível concluir o acesso: access_denied')
  })

  it('shows no alert when nothing failed', () => {
    withAuth({})

    render(<HomePage />)

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
