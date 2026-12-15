import { http, HttpResponse } from 'msw'
import { CONFLICT_CODES, type Customer, type CustomerRegistration } from '../features/customer/customer'

export const MOCK_CPF_IN_USE = '11144477735'
const MOCK_EMAIL = 'cliente@exemplo.com'
const PENDING_KYC = 'PENDING_KYC'
const BEARER_PREFIX = 'Bearer '
const CPF_DIGITS_SHOWN = 5

export function createCustomersHandlers(baseUrl: string) {
  let registeredCustomer: Customer | undefined

  return [
    http.get(`${baseUrl}/customers/me`, ({ request }) => {
      if (!hasBearerToken(request)) {
        return problem(401, 'Unauthorized')
      }
      return registeredCustomer ? HttpResponse.json(registeredCustomer) : problem(404, 'Not Found')
    }),

    http.post(`${baseUrl}/customers`, async ({ request }) => {
      if (!hasBearerToken(request)) {
        return problem(401, 'Unauthorized')
      }
      if (registeredCustomer) {
        return problem(409, 'Conflict', { code: CONFLICT_CODES.alreadyRegistered })
      }
      const registration = (await request.json()) as CustomerRegistration
      if (registration.cpf === MOCK_CPF_IN_USE) {
        return problem(409, 'Conflict', { code: CONFLICT_CODES.documentOrEmailInUse })
      }
      registeredCustomer = toCustomer(registration)
      return HttpResponse.json(registeredCustomer, { status: 201, headers: { Location: '/customers/me' } })
    }),
  ]
}

export function problem(status: number, title: string, extension: Record<string, unknown> = {}) {
  return HttpResponse.json(
    { type: 'about:blank', title, status, ...extension },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  )
}

export function toCustomer(registration: CustomerRegistration): Customer {
  return {
    id: crypto.randomUUID(),
    fullName: registration.fullName,
    email: MOCK_EMAIL,
    cpfMasked: maskCpf(registration.cpf),
    birthDate: registration.birthDate,
    phone: registration.phone,
    monthlyIncome: registration.monthlyIncome,
    address: registration.address,
    status: PENDING_KYC,
    createdAt: new Date().toISOString(),
  }
}

function maskCpf(cpf: string): string {
  const shown = cpf.slice(-CPF_DIGITS_SHOWN)
  return `***.***.${shown.slice(0, 3)}-${shown.slice(3)}`
}

function hasBearerToken(request: Request): boolean {
  return request.headers.get('Authorization')?.startsWith(BEARER_PREFIX) ?? false
}
