import { parseReaisToCents } from '../../shared/money/parseReaisToCents'
import type { CustomerRegistration } from './customer'
import { isBrazilianState } from './fields/brazilianStates'
import { isValidCpf } from './fields/cpf'
import { onlyDigits } from './fields/digits'
import { isValidMobilePhone, toE164 } from './fields/phone'
import { isValidZipCode } from './fields/zipCode'

export const FORM_FIELDS = [
  'fullName',
  'cpf',
  'birthDate',
  'phone',
  'monthlyIncome',
  'address.zipCode',
  'address.street',
  'address.number',
  'address.complement',
  'address.district',
  'address.city',
  'address.state',
] as const

export type FormField = (typeof FORM_FIELDS)[number]
export type CustomerFormValues = Record<FormField, string>
export type FieldErrors = Partial<Record<FormField, string>>

const CURRENCY = 'BRL'
const MONTHLY_INCOME_PREFIX = 'monthlyIncome.'

export const EMPTY_FORM: CustomerFormValues = Object.fromEntries(
  FORM_FIELDS.map((field) => [field, '']),
) as CustomerFormValues

const REQUIRED_MESSAGES: Record<Exclude<FormField, 'address.complement'>, string> = {
  fullName: 'Informe o nome completo.',
  cpf: 'Informe o CPF.',
  birthDate: 'Informe a data de nascimento.',
  phone: 'Informe o celular.',
  monthlyIncome: 'Informe a renda mensal.',
  'address.zipCode': 'Informe o CEP.',
  'address.street': 'Informe a rua.',
  'address.number': 'Informe o número.',
  'address.district': 'Informe o bairro.',
  'address.city': 'Informe a cidade.',
  'address.state': 'Escolha a UF.',
}

const FORMAT_CHECKS: Partial<Record<FormField, { isValid: (value: string, today: string) => boolean; message: string }>> = {
  cpf: { isValid: (value) => isValidCpf(onlyDigits(value)), message: 'CPF inválido. Confira os números.' },
  birthDate: { isValid: (value, today) => value <= today, message: 'A data de nascimento não pode estar no futuro.' },
  phone: {
    isValid: (value) => isValidMobilePhone(onlyDigits(value)),
    message: 'Informe um celular com DDD, por exemplo (11) 98765-4321.',
  },
  monthlyIncome: {
    isValid: (value) => parseReaisToCents(value) !== undefined,
    message: 'Informe a renda em reais, por exemplo 3.500,00.',
  },
  'address.zipCode': { isValid: (value) => isValidZipCode(onlyDigits(value)), message: 'O CEP tem 8 números.' },
  'address.state': { isValid: isBrazilianState, message: 'Escolha uma UF da lista.' },
}

export function validateCustomerForm(values: CustomerFormValues, today: string): FieldErrors {
  const errors: FieldErrors = {}
  for (const field of FORM_FIELDS) {
    const error = fieldError(field, values[field].trim(), today)
    if (error) {
      errors[field] = error
    }
  }
  return errors
}

function fieldError(field: FormField, value: string, today: string): string | undefined {
  if (field === 'address.complement') {
    return undefined
  }
  if (!value) {
    return REQUIRED_MESSAGES[field]
  }
  const check = FORMAT_CHECKS[field]
  return check && !check.isValid(value, today) ? check.message : undefined
}

export function toRegistration(values: CustomerFormValues): CustomerRegistration {
  const text = (field: FormField) => values[field].trim()
  const complement = text('address.complement')
  return {
    fullName: text('fullName'),
    cpf: onlyDigits(values.cpf),
    birthDate: text('birthDate'),
    phone: toE164(onlyDigits(values.phone)),
    monthlyIncome: { amountCents: requireCents(values.monthlyIncome), currency: CURRENCY },
    address: {
      zipCode: onlyDigits(values['address.zipCode']),
      street: text('address.street'),
      number: text('address.number'),
      ...(complement && { complement }),
      district: text('address.district'),
      city: text('address.city'),
      state: text('address.state'),
    },
  }
}

function requireCents(typedReais: string): number {
  const cents = parseReaisToCents(typedReais)
  if (cents === undefined) {
    throw new Error('Monthly income must be validated before building the registration')
  }
  return cents
}

export function formFieldOf(serverField: string): FormField | undefined {
  if (serverField.startsWith(MONTHLY_INCOME_PREFIX)) {
    return 'monthlyIncome'
  }
  return FORM_FIELDS.find((field) => field === serverField)
}
