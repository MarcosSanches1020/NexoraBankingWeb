import logoUrl from '../../assets/brand/nexora-logo.jpg'
import styles from './HomePage.module.css'

export function HomePage() {
  return (
    <main className={styles.page}>
      <img className={styles.logo} src={logoUrl} alt="Logotipo do NexoraBanking" />
      <h1 className={styles.title}>NexoraBanking</h1>
      <p className={styles.tagline}>Internet banking</p>
    </main>
  )
}
