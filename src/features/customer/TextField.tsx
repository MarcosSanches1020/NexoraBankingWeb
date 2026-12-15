import type { InputHTMLAttributes } from 'react'
import styles from './CustomerPage.module.css'
import { Field } from './Field'
import { invalidFieldProps } from './fieldAccessibility'

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'onChange' | 'value'> {
  id: string
  label: string
  value: string
  error: string | undefined
  onValueChange: (value: string) => void
  wide?: boolean
}

export function TextField({ id, label, value, error, onValueChange, wide, ...inputProps }: TextFieldProps) {
  return (
    <Field id={id} label={label} error={error} wide={wide}>
      <input
        {...inputProps}
        {...invalidFieldProps(id, error)}
        id={id}
        className={styles.input}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
      />
    </Field>
  )
}
