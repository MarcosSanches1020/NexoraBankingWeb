import { useId, useState } from 'react'
import type { Customer } from './customer'
import { CustomerDetails } from './CustomerDetails'
import styles from './CustomerPage.module.css'

export function CustomerSummary({ customer }: { customer: Customer }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const toggleId = useId()
  const detailsId = useId()

  return (
    <section className={`${styles.panel} ${styles.homePanel}`} aria-labelledby="customer-summary-title">
      <div className={styles.summaryCard}>
        <h1 id="customer-summary-title" className={styles.title}>
          Olá, {customer.fullName}
        </h1>
        <p className={styles.summaryLine}>CPF {customer.cpfMasked}</p>
        <button
          id={toggleId}
          type="button"
          className={styles.detailsToggle}
          aria-expanded={isExpanded}
          aria-controls={detailsId}
          onClick={() => setIsExpanded((expanded) => !expanded)}
        >
          Dados cadastrados
          <span className={styles.toggleIcon} aria-hidden="true" />
        </button>
      </div>
      <div id={detailsId} role="region" aria-labelledby={toggleId} hidden={!isExpanded}>
        <CustomerDetails customer={customer} />
      </div>
    </section>
  )
}
