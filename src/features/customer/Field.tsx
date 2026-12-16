import type { ReactNode } from 'react'
import styles from './CustomerPage.module.css'
import { errorIdOf } from './fieldAccessibility'

interface FieldProps {
  id: string
  label: string
  error: string | undefined
  wide?: boolean
  children: ReactNode
}

export function Field({ id, label, error, wide = false, children }: FieldProps) {
  return (
    <div className={wide ? `${styles.field} ${styles.wide}` : styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      {children}
      {error && (
        <p id={errorIdOf(id)} className={styles.fieldError}>
          {error}
        </p>
      )}
    </div>
  )
}
