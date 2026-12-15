const CURRENCY_SYMBOL = /^R\$\s*/
const PLAIN_AMOUNT = /^(\d+)(?:,(\d{1,2}))?$/
const GROUPED_AMOUNT = /^(\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?$/
const CENTS_DIGITS = 2
const LARGEST_SAFE_CENTS = BigInt(Number.MAX_SAFE_INTEGER)

// Built from the digits as text: in float, 0.29 * 100 is 28.999999999999996.
export function parseReaisToCents(typed: string): number | undefined {
  const amount = typed.trim().replace(CURRENCY_SYMBOL, '')
  const match = PLAIN_AMOUNT.exec(amount) ?? GROUPED_AMOUNT.exec(amount)
  if (!match?.[1]) {
    return undefined
  }

  const reais = match[1].replaceAll('.', '')
  const cents = (match[2] ?? '').padEnd(CENTS_DIGITS, '0')
  const totalCents = BigInt(`${reais}${cents}`)
  return totalCents <= LARGEST_SAFE_CENTS ? Number(totalCents) : undefined
}
