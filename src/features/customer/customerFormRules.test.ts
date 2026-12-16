import { describe, expect, it } from 'vitest'
import { EMPTY_FORM, formFieldOf, toRegistration, validateCustomerForm, type CustomerFormValues } from './customerFormRules'

const TODAY = '2026-12-15'

const FILLED: CustomerFormValues = {
  fullName: 'Ana Souza',
  cpf: '529.982.247-25',
  birthDate: '1990-05-20',
  phone: '(11) 98765-4321',
  monthlyIncome: '5.000,00',
  'address.zipCode': '01310-100',
  'address.street': 'Av. Paulista',
  'address.number': '1000',
  'address.complement': 'apto 12',
  'address.district': 'Bela Vista',
  'address.city': 'São Paulo',
  'address.state': 'SP',
}

describe('validateCustomerForm', () => {
  it('accepts a fully filled form', () => {
    expect(validateCustomerForm(FILLED, TODAY)).toEqual({})
  })

  it('accepts an empty complement, the only optional field', () => {
    expect(validateCustomerForm({ ...FILLED, 'address.complement': '' }, TODAY)).toEqual({})
  })

  it('requires every other field', () => {
    const errors = validateCustomerForm(EMPTY_FORM, TODAY)

    expect(Object.keys(errors)).toEqual([
      'fullName',
      'cpf',
      'birthDate',
      'phone',
      'monthlyIncome',
      'address.zipCode',
      'address.street',
      'address.number',
      'address.district',
      'address.city',
      'address.state',
    ])
  })

  it('treats a name made only of spaces as missing', () => {
    expect(validateCustomerForm({ ...FILLED, fullName: '   ' }, TODAY)).toEqual({ fullName: 'Informe o nome completo.' })
  })

  it('rejects a CPF with a wrong check digit', () => {
    expect(validateCustomerForm({ ...FILLED, cpf: '529.982.247-24' }, TODAY)).toEqual({
      cpf: 'CPF inválido. Confira os números.',
    })
  })

  it('rejects a birth date in the future', () => {
    expect(validateCustomerForm({ ...FILLED, birthDate: '2026-12-16' }, TODAY)).toEqual({
      birthDate: 'A data de nascimento não pode estar no futuro.',
    })
  })

  it('accepts a birth date of today, leaving the age rule to the server', () => {
    expect(validateCustomerForm({ ...FILLED, birthDate: TODAY }, TODAY)).toEqual({})
  })

  it('rejects a landline as mobile phone', () => {
    expect(Object.keys(validateCustomerForm({ ...FILLED, phone: '(11) 3456-7890' }, TODAY))).toEqual(['phone'])
  })

  it('rejects an income that is not an amount in reais', () => {
    expect(Object.keys(validateCustomerForm({ ...FILLED, monthlyIncome: '10,001' }, TODAY))).toEqual(['monthlyIncome'])
  })

  it('accepts zero income, which exists for students and people without income', () => {
    expect(validateCustomerForm({ ...FILLED, monthlyIncome: '0' }, TODAY)).toEqual({})
  })

  it('rejects a CEP without eight digits', () => {
    expect(validateCustomerForm({ ...FILLED, 'address.zipCode': '01310-10' }, TODAY)).toEqual({
      'address.zipCode': 'O CEP tem 8 números.',
    })
  })

  it('rejects a state code that does not exist', () => {
    expect(Object.keys(validateCustomerForm({ ...FILLED, 'address.state': 'XX' }, TODAY))).toEqual(['address.state'])
  })
})

describe('toRegistration', () => {
  it('builds the contract body: digits only, E.164 phone and income in cents', () => {
    expect(toRegistration(FILLED)).toEqual({
      fullName: 'Ana Souza',
      cpf: '52998224725',
      birthDate: '1990-05-20',
      phone: '+5511987654321',
      monthlyIncome: { amountCents: 500000, currency: 'BRL' },
      address: {
        zipCode: '01310100',
        street: 'Av. Paulista',
        number: '1000',
        complement: 'apto 12',
        district: 'Bela Vista',
        city: 'São Paulo',
        state: 'SP',
      },
    })
  })

  it('leaves the complement out when it is empty', () => {
    const { address } = toRegistration({ ...FILLED, 'address.complement': '  ' })

    expect(address).not.toHaveProperty('complement')
  })

  it('trims the text fields', () => {
    expect(toRegistration({ ...FILLED, fullName: '  Ana Souza  ' }).fullName).toBe('Ana Souza')
  })

  it('refuses to build a body with an unreadable income instead of sending a wrong amount', () => {
    expect(() => toRegistration({ ...FILLED, monthlyIncome: 'abc' })).toThrow()
  })
})

describe('formFieldOf', () => {
  it.each([
    ['fullName', 'fullName'],
    ['address.zipCode', 'address.zipCode'],
    ['monthlyIncome.amountCents', 'monthlyIncome'],
    ['monthlyIncome.currency', 'monthlyIncome'],
  ])('maps the server field %s to the form field %s', (serverField, formField) => {
    expect(formFieldOf(serverField)).toBe(formField)
  })

  it('returns nothing for a field the form does not have', () => {
    expect(formFieldOf('email')).toBeUndefined()
  })
})
