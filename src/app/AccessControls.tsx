import { useAuth } from 'react-oidc-context'
import buttons from '../shared/ui/buttons.module.css'
import styles from './AccessControls.module.css'

const REGISTRATION_PROMPT = 'create'

export function AccessControls() {
  const auth = useAuth()

  if (auth.isAuthenticated) {
    return <SignedInControls email={auth.user?.profile.email} onSignOut={() => void auth.signoutRedirect()} />
  }

  const isBusy = auth.isLoading || auth.activeNavigator !== undefined
  return (
    <div className={styles.controls}>
      <button type="button" className={buttons.secondaryButton} disabled={isBusy} onClick={() => void auth.signinRedirect()}>
        Entrar
      </button>
      <button
        type="button"
        className={buttons.primaryButton}
        disabled={isBusy}
        onClick={() => void auth.signinRedirect({ prompt: REGISTRATION_PROMPT })}
      >
        Criar conta
      </button>
    </div>
  )
}

interface SignedInControlsProps {
  email: string | undefined
  onSignOut: () => void
}

function SignedInControls({ email, onSignOut }: SignedInControlsProps) {
  return (
    <div className={styles.controls}>
      {email ? (
        <p className={styles.greeting}>Olá, {email}</p>
      ) : (
        <p role="alert" className={styles.error}>
          O login não trouxe o email da conta.
        </p>
      )}
      <button type="button" className={buttons.secondaryButton} onClick={onSignOut}>
        Sair
      </button>
    </div>
  )
}
