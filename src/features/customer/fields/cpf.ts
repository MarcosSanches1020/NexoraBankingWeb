import { applyMask, onlyDigits } from './digits'

const CPF_MASK = '###.###.###-##'
const CPF_LENGTH = 11
const BASE_LENGTH = 9
const REPEATED_DIGITS = /^(\d)\1+$/

export function formatCpf(typed: string): string {
  return applyMask(onlyDigits(typed).slice(0, CPF_LENGTH), CPF_MASK)
}

export function isValidCpf(digits: string): boolean {
  if (digits.length !== CPF_LENGTH || !/^\d+$/.test(digits) || REPEATED_DIGITS.test(digits)) {
    return false
  }
  const base = digits.slice(0, BASE_LENGTH)
  const firstCheckDigit = checkDigit(base)
  const secondCheckDigit = checkDigit(base + firstCheckDigit)
  return digits.endsWith(`${firstCheckDigit}${secondCheckDigit}`)
}

function checkDigit(digits: string): number {
  const firstWeight = digits.length + 1
  const weightedSum = [...digits].reduce((sum, digit, index) => sum + Number(digit) * (firstWeight - index), 0)
  const remainder = (weightedSum * 10) % 11
  return remainder === 10 ? 0 : remainder
}
