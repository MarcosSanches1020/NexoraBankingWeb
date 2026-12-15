import { WebStorageStateStore } from 'oidc-client-ts'
import type { AuthProviderNoUserManagerProps } from 'react-oidc-context'

type OidcEnvironment = Pick<ImportMetaEnv, 'VITE_OIDC_AUTHORITY' | 'VITE_OIDC_CLIENT_ID' | 'VITE_OIDC_REDIRECT_URI'>

const REQUESTED_SCOPES = 'openid email'

export function createAuthConfig(environment: OidcEnvironment): AuthProviderNoUserManagerProps {
  const homeUri = requireVariable(environment, 'VITE_OIDC_REDIRECT_URI')
  return {
    authority: requireVariable(environment, 'VITE_OIDC_AUTHORITY'),
    client_id: requireVariable(environment, 'VITE_OIDC_CLIENT_ID'),
    redirect_uri: homeUri,
    post_logout_redirect_uri: homeUri,
    scope: REQUESTED_SCOPES,
    userStore: new WebStorageStateStore({ store: window.sessionStorage }),
    onSigninCallback: removeAuthorizationResponseFromUrl,
  }
}

export function removeAuthorizationResponseFromUrl(): void {
  window.history.replaceState(window.history.state, document.title, window.location.pathname)
}

function requireVariable(environment: OidcEnvironment, name: keyof OidcEnvironment): string {
  const value = environment[name]?.trim()
  if (!value) {
    throw new Error(`Missing ${name}: copy .env.example to .env.local`)
  }
  return value
}
