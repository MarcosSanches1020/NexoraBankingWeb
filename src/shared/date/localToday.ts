const TWO_DIGITS = 2

export function localToday(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(TWO_DIGITS, '0')
  const day = String(now.getDate()).padStart(TWO_DIGITS, '0')
  return `${now.getFullYear()}-${month}-${day}`
}
