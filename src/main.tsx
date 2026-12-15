import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from 'react-oidc-context'
import './styles/tokens.css'
import './styles/global.css'
import { App } from './app/App'
import { createAuthConfig } from './auth/authConfig'
import { createCustomersApi } from './features/customer/customersApi'
import { readCustomersApiUrl } from './features/customer/customersApiConfig'

const MOCKS_ENABLED = 'true'

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Element #root not found in index.html')
}

const customersApiUrl = readCustomersApiUrl(import.meta.env)
const customersApi = createCustomersApi(customersApiUrl)

if (import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS === MOCKS_ENABLED) {
  const { startMockedCustomersApi } = await import('./mocks/browser')
  await startMockedCustomersApi(customersApiUrl)
}

createRoot(rootElement).render(
  <StrictMode>
    <AuthProvider {...createAuthConfig(import.meta.env)}>
      <App customersApi={customersApi} />
    </AuthProvider>
  </StrictMode>,
)
