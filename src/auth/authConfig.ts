import { WebStorageStateStore } from 'oidc-client-ts'
import type { AuthProviderNoUserManagerProps } from 'react-oidc-context'
import { requireVariable } from '../shared/env/requireVariable'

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
