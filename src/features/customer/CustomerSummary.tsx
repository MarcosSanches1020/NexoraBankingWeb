import type { Customer } from './customer'
import styles from './CustomerPage.module.css'

export function CustomerSummary({ customer }: { customer: Customer }) {
  return (
    <section className={styles.panel} aria-labelledby="customer-summary-title">
      <h1 id="customer-summary-title" className={styles.title}>
        Olá, {customer.fullName}
      </h1>
      <p className={styles.summaryLine}>CPF {customer.cpfMasked}</p>
    </section>
  )
}
