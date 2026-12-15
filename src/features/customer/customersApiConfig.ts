import { requireVariable } from '../../shared/env/requireVariable'

type CustomersEnvironment = Pick<ImportMetaEnv, 'VITE_CUSTOMERS_API_URL'>

export function readCustomersApiUrl(environment: CustomersEnvironment): string {
  return requireVariable(environment, 'VITE_CUSTOMERS_API_URL').replace(/\/+$/, '')
}
