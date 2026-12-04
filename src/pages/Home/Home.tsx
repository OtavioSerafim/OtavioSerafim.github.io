import { motion } from 'motion/react'
import { PageTransition } from '../../components/PageTransition'
import { About } from './About'
import { GhostTrigger } from './GhostTrigger'
import { Hero } from './Hero'
import styles from './Home.module.css'
import { Repos } from './Repos'
import { useReveal } from './reveal'
import { Socials } from './Socials'
import { Tools } from './Tools'

// Mesma estrutura do original: header, main (as seções) e footer como irmãos.
export function Home() {
  const footerReveal = useReveal(6)
  return (
    <PageTransition theme="landing" variant="fade">
      <div className={styles.backdrop} aria-hidden="true" />
      <div className={styles.container}>
        <Hero />
        <main>
          <About />
          <Tools />
          <Repos />
          <Socials />
        </main>
        <motion.footer className={styles.footer} data-reveal="" {...footerReveal}>
          <span className={styles.footerText}>© 2026 Otávio Serafim</span>
          <GhostTrigger />
        </motion.footer>
      </div>
    </PageTransition>
  )
}
