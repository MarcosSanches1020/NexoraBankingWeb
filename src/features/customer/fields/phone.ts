import { applyMask, onlyDigits } from './digits'

const MOBILE_MASK = '(##) #####-####'
const MOBILE_LENGTH = 11
const BRAZIL_COUNTRY_CODE = '+55'
const BRAZILIAN_MOBILE = /^[1-9]{2}9\d{8}$/

export function formatMobilePhone(typed: string): string {
  return applyMask(onlyDigits(typed).slice(0, MOBILE_LENGTH), MOBILE_MASK)
}

export function isValidMobilePhone(digits: string): boolean {
  return BRAZILIAN_MOBILE.test(digits)
}

export function toE164(digits: string): string {
  return `${BRAZIL_COUNTRY_CODE}${digits}`
}

export function formatE164MobilePhone(e164: string): string {
  if (!e164.startsWith(BRAZIL_COUNTRY_CODE)) {
    return e164
  }
  return formatMobilePhone(e164.slice(BRAZIL_COUNTRY_CODE.length))
}
