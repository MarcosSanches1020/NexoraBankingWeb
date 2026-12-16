import { applyMask, onlyDigits } from './digits'

const ZIP_CODE_MASK = '#####-###'
const ZIP_CODE_LENGTH = 8

export function formatZipCode(typed: string): string {
  return applyMask(onlyDigits(typed).slice(0, ZIP_CODE_LENGTH), ZIP_CODE_MASK)
}

export function isValidZipCode(digits: string): boolean {
  return digits.length === ZIP_CODE_LENGTH && /^\d+$/.test(digits)
}
