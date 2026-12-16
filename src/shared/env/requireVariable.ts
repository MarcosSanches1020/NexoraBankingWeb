export function requireVariable<Environment extends object>(environment: Environment, name: keyof Environment & string): string {
  const value = environment[name]
  const trimmed = typeof value === 'string' ? value.trim() : ''
  if (!trimmed) {
    throw new Error(`Missing ${name}: copy .env.example to .env.local`)
  }
  return trimmed
}
