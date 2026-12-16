import type { RequestFailure } from './customersApi'

export function failureMessage(failure: RequestFailure): string {
  switch (failure.kind) {
    case 'unauthorized':
      return 'Sua sessão não é mais válida. Saia e entre novamente.'
    case 'network-error':
      return 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.'
    case 'unexpected-response':
      return `O servidor respondeu com um erro inesperado (HTTP ${failure.status}). Tente novamente mais tarde.`
  }
}
