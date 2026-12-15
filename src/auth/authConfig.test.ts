import { afterEach, describe, expect, it } from 'vitest'
import { createAuthConfig, removeAuthorizationResponseFromUrl } from './authConfig'

const ENVIRONMENT = {
  VITE_OIDC_AUTHORITY: 'https://identity.example/realms/test',
  VITE_OIDC_CLIENT_ID: 'test-web',
  VITE_OIDC_REDIRECT_URI: 'https://app.example/',
}

describe('createAuthConfig', () => {
  it('takes authority, client and redirect from the environment', () => {
    const config = createAuthConfig(ENVIRONMENT)

    expect(config).toMatchObject({
      authority: 'https://identity.example/realms/test',
      client_id: 'test-web',
      redirect_uri: 'https://app.example/',
    })
  })

  it('sends the user back to the home page after logout', () => {
    expect(createAuthConfig(ENVIRONMENT).post_logout_redirect_uri).toBe('https://app.example/')
  })

  it('asks for the email so the signed-in user can be greeted', () => {
    expect(createAuthConfig(ENVIRONMENT).scope?.split(' ')).toEqual(['openid', 'email'])
  })

  it('keeps the session in sessionStorage so it dies with the tab', async () => {
    const { userStore } = createAuthConfig(ENVIRONMENT)

    await userStore?.set('probe', 'stored')

    expect(Object.values(window.sessionStorage)).toContain('stored')
    expect(Object.values(window.localStorage)).not.toContain('stored')
    window.sessionStorage.clear()
  })

  it.each(Object.keys(ENVIRONMENT))('fails loudly when %s is missing', (variable) => {
    const incomplete = { ...ENVIRONMENT, [variable]: undefined }

    expect(() => createAuthConfig(incomplete)).toThrow(variable)
  })

  it('fails loudly when a variable is blank', () => {
    expect(() => createAuthConfig({ ...ENVIRONMENT, VITE_OIDC_CLIENT_ID: ' ' })).toThrow('VITE_OIDC_CLIENT_ID')
  })
})

describe('removeAuthorizationResponseFromUrl', () => {
  afterEach(() => window.history.replaceState(null, '', '/'))

  it('drops code and state from the address bar, keeping the path', () => {
    window.history.replaceState(null, '', '/inicio?code=abc&state=xyz&session_state=s1')

    removeAuthorizationResponseFromUrl()

    expect(window.location.pathname).toBe('/inicio')
    expect(window.location.search).toBe('')
  })
})
