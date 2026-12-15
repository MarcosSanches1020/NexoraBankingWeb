const DISPLAY_LOCALE = 'pt-BR'

export function formatMoney(amountInMinorUnits: number, currency: string): string {
  if (!Number.isSafeInteger(amountInMinorUnits)) {
    throw new RangeError(`Amount must be an integer in minor units, received ${amountInMinorUnits}`)
  }

  const formatter = new Intl.NumberFormat(DISPLAY_LOCALE, { style: 'currency', currency })
  const minorUnitDigits = formatter.resolvedOptions().maximumFractionDigits
  if (minorUnitDigits === undefined) {
    throw new Error(`Intl did not report the minor unit digits of ${currency}`)
  }

  return formatter.format(toDecimalString(amountInMinorUnits, minorUnitDigits))
}

// Intl formats a decimal string exactly; dividing by 100 would put the amount in a float.
function toDecimalString(amountInMinorUnits: number, minorUnitDigits: number): Intl.StringNumericLiteral {
  const sign = amountInMinorUnits < 0 ? '-' : ''
  const digits = Math.abs(amountInMinorUnits).toString().padStart(minorUnitDigits + 1, '0')
  const decimal =
    minorUnitDigits === 0
      ? `${sign}${digits}`
      : `${sign}${digits.slice(0, -minorUnitDigits)}.${digits.slice(-minorUnitDigits)}`

  return decimal as Intl.StringNumericLiteral
}
