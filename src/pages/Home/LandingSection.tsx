import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import styles from './Home.module.css'
import { reveal } from './reveal'

type Props = {
  id: string
  label: string
  order: number
  last?: boolean
  children: ReactNode
}

/** Seção da landing com o rótulo h2, o aria-labelledby e a revelação ao rolar. */
export function LandingSection({ id, label, order, last = false, children }: Props) {
  return (
    <motion.section
      className={last ? styles.sectionLast : styles.section}
      aria-labelledby={id}
      data-reveal=""
      {...reveal(order)}
    >
      <h2 className={styles.sectionLabel} id={id}>
        {label}
      </h2>
      {children}
    </motion.section>
  )
}
