import { formatBrazilianDate } from '../../shared/date/formatBrazilianDate'
import { formatMoney } from '../../shared/money/formatMoney'
import type { Customer } from './customer'
import styles from './CustomerPage.module.css'
import { formatE164MobilePhone } from './fields/phone'
import { formatZipCode } from './fields/zipCode'

type RegisteredField = readonly [label: string, value: string]

export function CustomerDetails({ customer }: { customer: Customer }) {
  return (
    <dl className={styles.details}>
      {registeredFields(customer).map(([label, value]) => (
        <div key={label} className={styles.detail}>
          <dt className={styles.detailLabel}>{label}</dt>
          <dd className={styles.detailValue}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function registeredFields(customer: Customer): RegisteredField[] {
  const { address, monthlyIncome } = customer
  const complement = address.complement?.trim()

  return [
    ['Nome completo', customer.fullName],
    ['Email', customer.email],
    ['CPF', customer.cpfMasked],
    ['Data de nascimento', formatBrazilianDate(customer.birthDate)],
    ['Celular', formatE164MobilePhone(customer.phone)],
    ['Renda mensal declarada', formatMoney(monthlyIncome.amountCents, monthlyIncome.currency)],
    ['CEP', formatZipCode(address.zipCode)],
    ['Rua', address.street],
    ['Número', address.number],
    ...(complement ? [['Complemento', complement] as const] : []),
    ['Bairro', address.district],
    ['Cidade', address.city],
    ['UF', address.state],
  ]
}
