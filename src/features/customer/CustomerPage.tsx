import { useEffect, useState } from 'react'
import buttons from '../../shared/ui/buttons.module.css'
import type { Customer } from './customer'
import { CustomerForm } from './CustomerForm'
import styles from './CustomerPage.module.css'
import type { CustomersApi, MyCustomerResult } from './customersApi'
import { CustomerSummary } from './CustomerSummary'
import { failureMessage } from './failureMessage'

interface CustomerPageProps {
  api: CustomersApi
  accessToken: string
  email: string | undefined
}

export function CustomerPage({ api, accessToken, email }: CustomerPageProps) {
  const [myCustomer, setMyCustomer] = useState<MyCustomerResult>()
  const [loadAttempt, setLoadAttempt] = useState(0)

  useEffect(() => {
    let isCurrent = true
    void api.fetchMyCustomer(accessToken).then((result) => {
      if (isCurrent) {
        setMyCustomer(result)
      }
    })
    return () => {
      isCurrent = false
    }
  }, [api, accessToken, loadAttempt])

  function retry() {
    setMyCustomer(undefined)
    setLoadAttempt((attempt) => attempt + 1)
  }

  function showRegistered(customer: Customer) {
    setMyCustomer({ kind: 'customer', customer })
  }

  if (!myCustomer) {
    return (
      <p role="status" className={styles.status}>
        Carregando seus dados…
      </p>
    )
  }

  switch (myCustomer.kind) {
    case 'customer':
      return <CustomerSummary customer={myCustomer.customer} />
    case 'not-a-customer':
      return <CustomerForm api={api} accessToken={accessToken} email={email} onRegistered={showRegistered} />
    default:
      return (
        <section className={styles.panel}>
          <p role="alert" className={styles.alert}>
            {failureMessage(myCustomer)}
          </p>
          <button type="button" className={buttons.secondaryButton} onClick={retry}>
            Tentar novamente
          </button>
        </section>
      )
  }
}
