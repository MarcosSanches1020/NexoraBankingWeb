import type { ReactNode } from 'react'
import logoUrl from '../assets/brand/nexora-logo.jpg'
import { AccessControls } from './AccessControls'
import styles from './AppShell.module.css'

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <img className={styles.logo} src={logoUrl} alt="Logotipo do NexoraBanking" />
        <AccessControls />
      </header>

      <main className={styles.content}>{children}</main>

      <footer className={styles.footer}>
        <p className={styles.footerText}>
          NexoraBanking é um projeto de estudo e portfólio. Não é uma instituição financeira e não oferece produtos
          financeiros reais.
        </p>
      </footer>
    </div>
  )
}
