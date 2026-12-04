import { motion } from 'motion/react'
import { tools, type Tool } from '../../data/landing'
import { LandingSection } from './LandingSection'
import { fadeItem } from './reveal'
import styles from './Tools.module.css'

function ToolIcon({ icon }: Pick<Tool, 'icon'>) {
  if (icon.kind === 'svg') return <icon.Component />
  return <i className={icon.className} aria-hidden="true"></i>
}

export function Tools() {
  return (
    <LandingSection id="ferramentas-heading" label="Linguagens e ferramentas" order={3}>
      <div className={styles.grid}>
        {tools.map((tool) => (
          <motion.a
            key={tool.href}
            href={tool.href}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.badge}
            title={tool.title}
            variants={fadeItem}
            data-reveal=""
          >
            <ToolIcon icon={tool.icon} /> {tool.name}
          </motion.a>
        ))}
      </div>
    </LandingSection>
  )
}
