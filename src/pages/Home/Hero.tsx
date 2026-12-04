import { motion } from 'motion/react'
import styles from './Hero.module.css'
import { useReveal } from './reveal'

/** Header com foto e texto: empilhados no celular, lado a lado a partir de 768px. */
export function Hero() {
  const revealProps = useReveal(1)
  return (
    <motion.header className={styles.hero} aria-label="Apresentação" data-reveal="" {...revealProps}>
      <div className={styles.layout}>
        <div className={styles.photoWrap}>
          <img
            src="/foto.jpg"
            alt="Foto de Otávio Serafim"
            className={styles.photo}
            width="720"
            height="1080"
            fetchPriority="high"
          />
        </div>
        <div>
          <h1 className={styles.title}>Otávio Serafim de Souza Matos</h1>
          <p className={styles.subtitle}>Desenvolvedor Pleno focado em performance e escalabilidade</p>
          <p className={styles.tagline}>Engenharia de Sistemas @ UFMG · Belo Horizonte, MG</p>
        </div>
      </div>
    </motion.header>
  )
}
