import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { createCustomersHandlers, problem } from '../../mocks/customersHandlers'
import { mswServer, TEST_CUSTOMERS_API_URL } from '../../test/mswServer'
import type { CustomerRegistration } from './customer'
import { createCustomersApi } from './customersApi'

const ACCESS_TOKEN = 'access-token'
const api = createCustomersApi(TEST_CUSTOMERS_API_URL)

const REGISTRATION: CustomerRegistration = {
  fullName: 'Ana Souza',
  cpf: '52998224725',
  birthDate: '1990-05-20',
  phone: '+5511987654321',
  monthlyIncome: { amountCents: 500000, currency: 'BRL' },
  address: {
    zipCode: '01310100',
    street: 'Av. Paulista',
    number: '1000',
    district: 'Bela Vista',
    city: 'São Paulo',
    state: 'SP',
  },
}

beforeEach(() => mswServer.use(...createCustomersHandlers(TEST_CUSTOMERS_API_URL)))

describe('fetchMyCustomer', () => {
  it('sends the access token as a Bearer credential', async () => {
    let authorization: string | null = null
    mswServer.use(
      http.get(`${TEST_CUSTOMERS_API_URL}/customers/me`, ({ request }) => {
        authorization = request.headers.get('Authorization')
        return problem(404, 'Not Found')
      }),
    )

    await api.fetchMyCustomer(ACCESS_TOKEN)

    expect(authorization).toBe('Bearer access-token')
  })

  it('reports a signed-in user who is not a customer yet on 404', async () => {
    expect(await api.fetchMyCustomer(ACCESS_TOKEN)).toEqual({ kind: 'not-a-customer' })
  })

  it('returns the customer on 200', async () => {
    await api.register(ACCESS_TOKEN, REGISTRATION)

    const result = await api.fetchMyCustomer(ACCESS_TOKEN)

    expect(result).toMatchObject({ kind: 'customer', customer: { fullName: 'Ana Souza', cpfMasked: '***.***.247-25' } })
  })

  it('reports 401 as unauthorized', async () => {
    mswServer.use(http.get(`${TEST_CUSTOMERS_API_URL}/customers/me`, () => problem(401, 'Unauthorized')))

    expect(await api.fetchMyCustomer(ACCESS_TOKEN)).toEqual({ kind: 'unauthorized' })
  })

  it('reports a network failure instead of throwing', async () => {
    mswServer.use(http.get(`${TEST_CUSTOMERS_API_URL}/customers/me`, () => HttpResponse.error()))

    expect(await api.fetchMyCustomer(ACCESS_TOKEN)).toEqual({ kind: 'network-error' })
  })

  it('reports any other status with its number', async () => {
    mswServer.use(http.get(`${TEST_CUSTOMERS_API_URL}/customers/me`, () => problem(500, 'Internal Server Error')))

    expect(await api.fetchMyCustomer(ACCESS_TOKEN)).toEqual({ kind: 'unexpected-response', status: 500 })
  })
})

describe('register', () => {
  it('posts the registration as JSON with the Bearer token', async () => {
    let received: { authorization: string | null; contentType: string | null; body: unknown } | undefined
    mswServer.use(
      http.post(`${TEST_CUSTOMERS_API_URL}/customers`, async ({ request }) => {
        received = {
          authorization: request.headers.get('Authorization'),
          contentType: request.headers.get('Content-Type'),
          body: await request.json(),
        }
        return problem(500, 'Internal Server Error')
      }),
    )

    await api.register(ACCESS_TOKEN, REGISTRATION)

    expect(received).toEqual({ authorization: 'Bearer access-token', contentType: 'application/json', body: REGISTRATION })
  })

  it('returns the created customer on 201', async () => {
    const result = await api.register(ACCESS_TOKEN, REGISTRATION)

    expect(result).toMatchObject({ kind: 'registered', customer: { fullName: 'Ana Souza' } })
  })

  it('returns the field errors of a 400', async () => {
    const errors = [{ field: 'address.zipCode', message: 'CEP inválido' }]
    mswServer.use(http.post(`${TEST_CUSTOMERS_API_URL}/customers`, () => problem(400, 'Bad Request', { errors })))

    expect(await api.register(ACCESS_TOKEN, REGISTRATION)).toEqual({ kind: 'invalid', errors })
  })

  it('treats a 400 without field errors as unexpected, so it is not shown as a blank form', async () => {
    mswServer.use(http.post(`${TEST_CUSTOMERS_API_URL}/customers`, () => problem(400, 'Bad Request')))

    expect(await api.register(ACCESS_TOKEN, REGISTRATION)).toEqual({ kind: 'unexpected-response', status: 400 })
  })

  it('treats a 400 with an empty error list as unexpected, so the failure is not silent', async () => {
    mswServer.use(http.post(`${TEST_CUSTOMERS_API_URL}/customers`, () => problem(400, 'Bad Request', { errors: [] })))

    expect(await api.register(ACCESS_TOKEN, REGISTRATION)).toEqual({ kind: 'unexpected-response', status: 400 })
  })

  it('returns the conflict code of a 409', async () => {
    await api.register(ACCESS_TOKEN, REGISTRATION)

    expect(await api.register(ACCESS_TOKEN, REGISTRATION)).toEqual({
      kind: 'conflict',
      code: 'CUSTOMER_ALREADY_REGISTERED',
    })
  })

  it('treats a 409 with an unknown code as unexpected, so no wrong conflict message is shown', async () => {
    mswServer.use(http.post(`${TEST_CUSTOMERS_API_URL}/customers`, () => problem(409, 'Conflict', { code: 'SOMETHING_ELSE' })))

    expect(await api.register(ACCESS_TOKEN, REGISTRATION)).toEqual({ kind: 'unexpected-response', status: 409 })
  })

  it('reports 401 as unauthorized', async () => {
    mswServer.use(http.post(`${TEST_CUSTOMERS_API_URL}/customers`, () => problem(401, 'Unauthorized')))

    expect(await api.register(ACCESS_TOKEN, REGISTRATION)).toEqual({ kind: 'unauthorized' })
  })

  it('reports a network failure instead of throwing', async () => {
    mswServer.use(http.post(`${TEST_CUSTOMERS_API_URL}/customers`, () => HttpResponse.error()))

    expect(await api.register(ACCESS_TOKEN, REGISTRATION)).toEqual({ kind: 'network-error' })
  })
})
