import styles from './About.module.css'
import { LandingSection } from './LandingSection'

export function About() {
  return (
    <LandingSection id="sobre-heading" label="Sobre" order={2}>
      <div className={styles.card}>
        <div className={styles.icon} aria-hidden="true">
          <i className="bi bi-lightning-charge-fill"></i>
        </div>
        <p className={styles.text}>
          Antes o principal desenvolvedor back-end na <strong>Seu Cliente Oculto Levantamento de Informações</strong>,
          garantindo disponibilidade de dados em tempo real mesmo com cálculos complexos sobre milhares de registros.
          Atualmente migrando para uma função mais ligada a arquitetura de software, desenvolvendo documentos técnicos
          de especificação utilizados pelo time de desenvolvimento.
        </p>
        <div className={styles.icon} aria-hidden="true">
          <i className="bi bi-mortarboard-fill"></i>
        </div>
        <p className={styles.text}>
          Com muito orgulho, construo minha base analítica no curso de <strong>Engenharia de Sistemas na UFMG</strong>,
          em Belo Horizonte, onde combino rigor técnico com visão de holística de sistemas.
        </p>
        <div className={styles.icon} aria-hidden="true">
          <i className="bi bi-cpu-fill"></i>
        </div>
        <p className={styles.textLast}>
          Estou imerso em <strong>IoT</strong>: programando <strong>ESP32</strong> e aprendendo soldagem de circuitos.
          Também estou me interesso por self-hosting de modelos de IA utilizando o <strong>Ollama</strong>. No tempo
          livre, videogame e estudos.
        </p>
      </div>
    </LandingSection>
  )
}
