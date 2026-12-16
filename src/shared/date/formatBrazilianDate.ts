const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

// Read as text: new Date('1990-05-20') is UTC midnight, the day before in Brazil.
export function formatBrazilianDate(isoDate: string): string {
  const match = ISO_DATE.exec(isoDate)
  if (!match) {
    throw new RangeError(`Expected an ISO date (aaaa-mm-dd), received "${isoDate}"`)
  }

  const [, year, month, day] = match
  return `${day}/${month}/${year}`
}
