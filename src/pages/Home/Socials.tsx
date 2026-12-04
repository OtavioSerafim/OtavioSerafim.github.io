import { socials } from '../../data/landing'
import { LandingSection } from './LandingSection'
import styles from './Socials.module.css'

export function Socials() {
  return (
    <LandingSection id="redes-heading" label="Redes sociais" order={5} last>
      <div className={styles.list}>
        {socials.map((social) => (
          <a
            key={social.href}
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.link}
            aria-label={social.ariaLabel}
          >
            <i className={social.iconClass} aria-hidden="true"></i>
            <span>{social.label}</span>
          </a>
        ))}
      </div>
    </LandingSection>
  )
}
