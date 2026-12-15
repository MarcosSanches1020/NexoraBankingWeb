import { useAuth } from 'react-oidc-context'
import logoUrl from '../../assets/brand/nexora-logo.jpg'
import { AccessControls } from './AccessControls'
import styles from './HomePage.module.css'

const PILLARS = [
  { title: 'Dados protegidos', text: 'Seu CPF é guardado criptografado, nunca em texto aberto.' },
  { title: 'Cada centavo registrado', text: 'O saldo é calculado a partir de cada movimentação, não digitado.' },
  { title: 'Histórico preservado', text: 'Alterações nos seus dados ficam registradas, sem apagar o passado.' },
  { title: 'Acesso seguro', text: 'Login com padrões abertos de mercado (OAuth 2 e OpenID Connect).' },
]

export function HomePage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <img className={styles.logo} src={logoUrl} alt="Logotipo do NexoraBanking" />
        <AccessControls />
      </header>

      <main className={styles.content}>
        <AccessErrorAlert />
        <h1 className={styles.title}>Simples por fora. Rigoroso por dentro.</h1>
        <p className={styles.subtitle}>Um banco digital de estudo, construído com as práticas de um banco de verdade.</p>
        <ul className={styles.pillars}>
          {PILLARS.map((pillar) => (
            <li key={pillar.title} className={styles.pillar}>
              <h2 className={styles.pillarTitle}>{pillar.title}</h2>
              <p className={styles.pillarText}>{pillar.text}</p>
            </li>
          ))}
        </ul>
      </main>

      <footer className={styles.footer}>
        <p className={styles.footerText}>
          NexoraBanking é um projeto de estudo e portfólio. Não é uma instituição financeira e não oferece produtos
          financeiros reais.
        </p>
      </footer>
    </div>
  )
}

function AccessErrorAlert() {
  const { error } = useAuth()
  if (!error) {
    return null
  }
  return (
    <p role="alert" className={styles.error}>
      Não foi possível concluir o acesso: {error.message}
    </p>
  )
}
