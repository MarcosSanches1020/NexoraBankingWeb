import { isConflictCode, type ConflictCode, type Customer, type CustomerRegistration, type FieldError } from './customer'

const MY_CUSTOMER_PATH = '/customers/me'
const CUSTOMERS_PATH = '/customers'
const HTTP_OK = 200
const HTTP_CREATED = 201
const HTTP_BAD_REQUEST = 400
const HTTP_UNAUTHORIZED = 401
const HTTP_NOT_FOUND = 404
const HTTP_CONFLICT = 409

export type RequestFailure =
  | { kind: 'unauthorized' }
  | { kind: 'network-error' }
  | { kind: 'unexpected-response'; status: number }

export type MyCustomerResult = { kind: 'customer'; customer: Customer } | { kind: 'not-a-customer' } | RequestFailure

export type RegistrationResult =
  | { kind: 'registered'; customer: Customer }
  | { kind: 'invalid'; errors: FieldError[] }
  | { kind: 'conflict'; code: ConflictCode }
  | RequestFailure

export interface CustomersApi {
  fetchMyCustomer(accessToken: string): Promise<MyCustomerResult>
  register(accessToken: string, registration: CustomerRegistration): Promise<RegistrationResult>
}

export function createCustomersApi(baseUrl: string): CustomersApi {
  return {
    async fetchMyCustomer(accessToken) {
      const response = await send(`${baseUrl}${MY_CUSTOMER_PATH}`, { headers: authorization(accessToken) })
      if (response instanceof Response) {
        return readMyCustomer(response)
      }
      return response
    },

    async register(accessToken, registration) {
      const response = await send(`${baseUrl}${CUSTOMERS_PATH}`, {
        method: 'POST',
        headers: { ...authorization(accessToken), 'Content-Type': 'application/json' },
        body: JSON.stringify(registration),
      })
      if (response instanceof Response) {
        return readRegistration(response)
      }
      return response
    },
  }
}

async function send(url: string, init: RequestInit): Promise<Response | RequestFailure> {
  try {
    return await fetch(url, init)
  } catch {
    return { kind: 'network-error' }
  }
}

async function readMyCustomer(response: Response): Promise<MyCustomerResult> {
  switch (response.status) {
    case HTTP_OK:
      return { kind: 'customer', customer: (await response.json()) as Customer }
    case HTTP_NOT_FOUND:
      return { kind: 'not-a-customer' }
    default:
      return failureFrom(response)
  }
}

async function readRegistration(response: Response): Promise<RegistrationResult> {
  switch (response.status) {
    case HTTP_CREATED:
      return { kind: 'registered', customer: (await response.json()) as Customer }
    case HTTP_BAD_REQUEST: {
      const problem = await readProblem(response)
      return problem?.errors?.length ? { kind: 'invalid', errors: problem.errors } : unexpected(response)
    }
    case HTTP_CONFLICT: {
      const code = (await readProblem(response))?.code
      return isConflictCode(code) ? { kind: 'conflict', code } : unexpected(response)
    }
    default:
      return failureFrom(response)
  }
}

interface ProblemDetails {
  code?: string
  errors?: FieldError[]
}

async function readProblem(response: Response): Promise<ProblemDetails | undefined> {
  try {
    return (await response.json()) as ProblemDetails
  } catch {
    return undefined
  }
}

function failureFrom(response: Response): RequestFailure {
  return response.status === HTTP_UNAUTHORIZED ? { kind: 'unauthorized' } : unexpected(response)
}

function unexpected(response: Response): RequestFailure {
  return { kind: 'unexpected-response', status: response.status }
}

function authorization(accessToken: string): Record<string, string> {
  return { Authorization: `Bearer ${accessToken}` }
}
