import { Link } from 'react-router'
import { PageTransition } from '../../components/PageTransition'
import styles from './Rpg.module.css'

const TITLE = 'RPG // Em construção'

export function Rpg() {
  return (
    <PageTransition theme="cyberpunk" variant="glitch">
      <main className={styles.page}>
        <span className={styles.tag}>Provisório</span>
        <h1 className={styles.title} data-text={TITLE}>
          {TITLE}
        </h1>
        <p className={styles.text}>
          Texto provisório: esta página ainda vai receber o conteúdo do RPG.
        </p>
        <Link to="/" className={styles.back}>
          Voltar
        </Link>
      </main>
    </PageTransition>
  )
}
