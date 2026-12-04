import { motion } from 'motion/react'
import { PageTransition } from '../../components/PageTransition'
import { About } from './About'
import { Hero } from './Hero'
import styles from './Home.module.css'
import { Repos } from './Repos'
import { reveal } from './reveal'
import { Socials } from './Socials'
import { Tools } from './Tools'

// PageTransition já renderiza o <main>. O header e o footer do original ficam
// dentro dele, porque um <main> aninhado seria inválido.
export function Home() {
  return (
    <PageTransition theme="landing" variant="fade">
      <div className={styles.backdrop} aria-hidden="true" />
      <div className={styles.container}>
        <Hero />
        <About />
        <Tools />
        <Repos />
        <Socials />
        <motion.footer className={styles.footer} data-reveal="" {...reveal(6)}>
          <span className={styles.footerText}>© 2026 Otávio Serafim</span>
        </motion.footer>
      </div>
    </PageTransition>
  )
}
