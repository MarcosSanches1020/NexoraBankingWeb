export interface Money {
  amountCents: number
  currency: string
}

export interface Address {
  zipCode: string
  street: string
  number: string
  complement?: string
  district: string
  city: string
  state: string
}

export interface CustomerRegistration {
  fullName: string
  cpf: string
  birthDate: string
  phone: string
  monthlyIncome: Money
  address: Address
}

export interface Customer {
  id: string
  fullName: string
  email: string
  cpfMasked: string
  birthDate: string
  phone: string
  monthlyIncome: Money
  address: Address
  status: string
  createdAt: string
}

export interface FieldError {
  field: string
  message: string
}

export const CONFLICT_CODES = {
  alreadyRegistered: 'CUSTOMER_ALREADY_REGISTERED',
  documentOrEmailInUse: 'DOCUMENT_OR_EMAIL_IN_USE',
} as const

export type ConflictCode = (typeof CONFLICT_CODES)[keyof typeof CONFLICT_CODES]

export function isConflictCode(code: unknown): code is ConflictCode {
  return Object.values(CONFLICT_CODES).some((known) => known === code)
}
