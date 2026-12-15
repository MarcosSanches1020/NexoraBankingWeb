import styles from './CustomerPage.module.css'
import { Field } from './Field'
import { invalidFieldProps } from './fieldAccessibility'
import { BRAZILIAN_STATES } from './fields/brazilianStates'

interface StateSelectProps {
  id: string
  value: string
  error: string | undefined
  onValueChange: (value: string) => void
}

export function StateSelect({ id, value, error, onValueChange }: StateSelectProps) {
  return (
    <Field id={id} label="UF" error={error}>
      <select
        {...invalidFieldProps(id, error)}
        id={id}
        className={styles.input}
        value={value}
        autoComplete="address-level1"
        onChange={(event) => onValueChange(event.target.value)}
      >
        <option value="">Selecione</option>
        {BRAZILIAN_STATES.map((state) => (
          <option key={state} value={state}>
            {state}
          </option>
        ))}
      </select>
    </Field>
  )
}
