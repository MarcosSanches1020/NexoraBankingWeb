import { setupServer } from 'msw/node'

export const TEST_CUSTOMERS_API_URL = 'http://customers.test'

export const mswServer = setupServer()
