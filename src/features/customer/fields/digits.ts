export function onlyDigits(typed: string): string {
  return typed.replace(/\D/g, '')
}

export function applyMask(digits: string, mask: string): string {
  let formatted = ''
  let nextDigit = 0
  for (const slot of mask) {
    if (nextDigit >= digits.length) {
      break
    }
    if (slot === '#') {
      formatted += digits[nextDigit]
      nextDigit += 1
    } else {
      formatted += slot
    }
  }
  return formatted
}
