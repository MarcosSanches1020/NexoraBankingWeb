import styles from './HomePage.module.css'

export function HomePage() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>NexoraBanking</h1>
      <p className={styles.tagline}>Internet banking</p>
    </main>
  )
}
