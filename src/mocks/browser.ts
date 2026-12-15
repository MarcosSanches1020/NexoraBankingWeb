import { setupWorker } from 'msw/browser'
import { createCustomersHandlers } from './customersHandlers'

export async function startMockedCustomersApi(customersApiUrl: string): Promise<void> {
  await setupWorker(...createCustomersHandlers(customersApiUrl)).start({ onUnhandledFrame: 'bypass' })
}
