import { useAuth } from 'react-oidc-context'
import { CustomerPage } from '../features/customer/CustomerPage'
import type { CustomersApi } from '../features/customer/customersApi'
import { HomePage } from '../features/home/HomePage'
import { AppShell } from './AppShell'

export function App({ customersApi }: { customersApi: CustomersApi }) {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated || !user) {
    return <HomePage />
  }
  return (
    <AppShell>
      <CustomerPage api={customersApi} accessToken={user.access_token} email={user.profile.email} />
    </AppShell>
  )
}
