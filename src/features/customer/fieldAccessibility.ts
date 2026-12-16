export function errorIdOf(fieldId: string): string {
  return `${fieldId}-error`
}

export function invalidFieldProps(fieldId: string, error: string | undefined) {
  return {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorIdOf(fieldId) : undefined,
  }
}
