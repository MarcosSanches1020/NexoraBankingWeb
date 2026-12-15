import { useEffect, useRef, useState, type FormEvent } from 'react'
import { localToday } from '../../shared/date/localToday'
import buttons from '../../shared/ui/buttons.module.css'
import { CONFLICT_CODES, type ConflictCode, type Customer, type FieldError } from './customer'
import {
  EMPTY_FORM,
  formFieldOf,
  toRegistration,
  validateCustomerForm,
  type FieldErrors,
  type FormField,
} from './customerFormRules'
import styles from './CustomerPage.module.css'
import type { CustomersApi, RegistrationResult } from './customersApi'
import { failureMessage } from './failureMessage'
import { formatCpf } from './fields/cpf'
import { formatMobilePhone } from './fields/phone'
import { formatZipCode } from './fields/zipCode'
import { StateSelect } from './StateSelect'
import { TextField } from './TextField'

const FIELD_FORMATTERS: Partial<Record<FormField, (typed: string) => string>> = {
  cpf: formatCpf,
  phone: formatMobilePhone,
  'address.zipCode': formatZipCode,
}

const CONFLICT_MESSAGES: Record<ConflictCode, string> = {
  [CONFLICT_CODES.alreadyRegistered]: 'Você já tem cadastro. Recarregue a página para ver seus dados.',
  [CONFLICT_CODES.documentOrEmailInUse]: 'Não foi possível concluir o cadastro com os dados informados.',
}

const FIRST_INVALID_FIELD = '[aria-invalid="true"]'

interface CustomerFormProps {
  api: CustomersApi
  accessToken: string
  email: string | undefined
  onRegistered: (customer: Customer) => void
}

export function CustomerForm({ api, accessToken, email, onRegistered }: CustomerFormProps) {
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string>()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const shouldFocusFirstError = useRef(false)

  useEffect(() => {
    if (shouldFocusFirstError.current) {
      shouldFocusFirstError.current = false
      formRef.current?.querySelector<HTMLElement>(FIRST_INVALID_FIELD)?.focus()
    }
  }, [errors])

  function showFieldErrors(fieldErrors: FieldErrors) {
    shouldFocusFirstError.current = true
    setErrors(fieldErrors)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(undefined)
    const validationErrors = validateCustomerForm(values, localToday())
    if (Object.keys(validationErrors).length > 0) {
      showFieldErrors(validationErrors)
      return
    }

    setErrors({})
    setIsSubmitting(true)
    const result = await api.register(accessToken, toRegistration(values))
    setIsSubmitting(false)
    showOutcome(result)
  }

  function showOutcome(result: RegistrationResult) {
    switch (result.kind) {
      case 'registered':
        onRegistered(result.customer)
        return
      case 'invalid': {
        const { fieldErrors, unmatchedMessages } = splitServerErrors(result.errors)
        showFieldErrors(fieldErrors)
        setFormError(unmatchedMessages.join(' ') || undefined)
        return
      }
      case 'conflict':
        setFormError(CONFLICT_MESSAGES[result.code])
        return
      default:
        setFormError(failureMessage(result))
    }
  }

  const fieldProps = (field: FormField) => ({
    id: fieldIdOf(field),
    value: values[field],
    error: errors[field],
    onValueChange: (typed: string) =>
      setValues((current) => ({ ...current, [field]: FIELD_FORMATTERS[field]?.(typed) ?? typed })),
  })

  return (
    <section className={styles.panel} aria-labelledby="customer-form-title">
      <h1 id="customer-form-title" className={styles.title}>
        Seus dados
      </h1>
      <p className={styles.intro}>Para concluir seu cadastro, precisamos de alguns dados.</p>
      {email && (
        <p className={styles.accountEmail}>
          Email da conta: <strong>{email}</strong>
        </p>
      )}

      <form ref={formRef} className={styles.form} noValidate onSubmit={(event) => void submit(event)}>
        <TextField {...fieldProps('fullName')} label="Nome completo" autoComplete="name" wide />
        <TextField {...fieldProps('cpf')} label="CPF" inputMode="numeric" placeholder="000.000.000-00" />
        <TextField {...fieldProps('birthDate')} label="Data de nascimento" type="date" autoComplete="bday" max={localToday()} />
        <TextField
          {...fieldProps('phone')}
          label="Celular"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="(11) 98765-4321"
        />
        <TextField {...fieldProps('monthlyIncome')} label="Renda mensal (R$)" inputMode="decimal" placeholder="3.500,00" />

        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>Endereço residencial</legend>
          <TextField {...fieldProps('address.zipCode')} label="CEP" inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" />
          <TextField {...fieldProps('address.street')} label="Rua" autoComplete="address-line1" wide />
          <TextField {...fieldProps('address.number')} label="Número" />
          <TextField {...fieldProps('address.complement')} label="Complemento (opcional)" autoComplete="address-line2" />
          <TextField {...fieldProps('address.district')} label="Bairro" />
          <TextField {...fieldProps('address.city')} label="Cidade" autoComplete="address-level2" />
          <StateSelect {...fieldProps('address.state')} />
        </fieldset>

        {formError && (
          <p role="alert" className={styles.alert}>
            {formError}
          </p>
        )}
        <div className={styles.actions}>
          <button type="submit" className={buttons.primaryButton} disabled={isSubmitting}>
            {isSubmitting ? 'Enviando…' : 'Concluir cadastro'}
          </button>
        </div>
      </form>
    </section>
  )
}

function fieldIdOf(field: FormField): string {
  return `customer-${field.replace('.', '-')}`
}

function splitServerErrors(serverErrors: FieldError[]) {
  const fieldErrors: FieldErrors = {}
  const unmatchedMessages: string[] = []
  for (const { field, message } of serverErrors) {
    const formField = formFieldOf(field)
    if (formField) {
      fieldErrors[formField] ??= message
    } else {
      unmatchedMessages.push(message)
    }
  }
  return { fieldErrors, unmatchedMessages }
}
