import { motion } from 'motion/react'
import { repos } from '../../data/landing'
import { LandingSection } from './LandingSection'
import { riseItem } from './reveal'
import styles from './Repos.module.css'

export function Repos() {
  return (
    <LandingSection id="repos-heading" label="Principais repositórios" order={4}>
      <div className={styles.grid}>
        {repos.map((repo) => (
          // O wrapper anima a entrada; o hover em CSS fica no link, sem conflito de transform.
          <motion.div key={repo.href} className={styles.item} variants={riseItem} data-reveal="">
            <a href={repo.href} target="_blank" rel="noopener noreferrer" className={styles.card} title={repo.title}>
              <h3 className={styles.title}>{repo.name}</h3>
              <p className={styles.description}>{repo.description}</p>
              <span className={styles.cta}>
                Ver no GitHub <i className="bi bi-arrow-right"></i>
              </span>
            </a>
          </motion.div>
        ))}
      </div>
    </LandingSection>
  )
}
