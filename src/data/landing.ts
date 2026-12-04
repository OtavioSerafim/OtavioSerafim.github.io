import type { FC } from 'react'
import { EsphomeIcon } from '../components/icons/EsphomeIcon'
import { OllamaIcon } from '../components/icons/OllamaIcon'

// Textos copiados do index.html original (tests/fixtures/original-index.html).
// Não altere sem atualizar o fixture: o teste de conteúdo compara os dois.

export type Tool = {
  name: string
  href: string
  title: string
  icon: { kind: 'devicon' | 'bi'; className: string } | { kind: 'svg'; Component: FC }
}

export type Repo = { name: string; href: string; title: string; description: string }

export type Social = { label: string; href: string; ariaLabel: string; iconClass: string }

export const tools: Tool[] = [
  { name: 'C++', href: 'https://isocpp.org/', title: 'Site oficial do C++', icon: { kind: 'devicon', className: 'devicon-cplusplus-plain' } },
  { name: 'Python', href: 'https://www.python.org/', title: 'Site oficial do Python', icon: { kind: 'devicon', className: 'devicon-python-plain' } },
  { name: 'JavaScript', href: 'https://developer.mozilla.org/pt-BR/docs/Web/JavaScript', title: 'JavaScript na MDN', icon: { kind: 'devicon', className: 'devicon-javascript-plain' } },
  { name: 'Express', href: 'https://expressjs.com/', title: 'Site oficial do Express', icon: { kind: 'devicon', className: 'devicon-express-original' } },
  { name: 'Next.js', href: 'https://nextjs.org/', title: 'Site oficial do Next.js', icon: { kind: 'devicon', className: 'devicon-nextjs-plain' } },
  { name: 'HTML5', href: 'https://developer.mozilla.org/pt-BR/docs/Web/HTML', title: 'HTML na MDN', icon: { kind: 'devicon', className: 'devicon-html5-plain' } },
  { name: 'PostgreSQL', href: 'https://www.postgresql.org/', title: 'Site oficial do PostgreSQL', icon: { kind: 'devicon', className: 'devicon-postgresql-plain' } },
  { name: 'Godot', href: 'https://godotengine.org/', title: 'Site oficial do Godot Engine', icon: { kind: 'devicon', className: 'devicon-godot-plain' } },
  { name: 'pygame', href: 'https://www.pygame.org/', title: 'Site oficial do pygame', icon: { kind: 'bi', className: 'bi bi-controller' } },
  { name: 'Ollama', href: 'https://ollama.com/', title: 'Site oficial do Ollama', icon: { kind: 'svg', Component: OllamaIcon } },
  { name: 'ESPHome', href: 'https://esphome.io/', title: 'Site oficial do ESPHome', icon: { kind: 'svg', Component: EsphomeIcon } },
]

export const repos: Repo[] = [
  {
    name: 'Pacote-Notificacoes',
    href: 'https://github.com/OtavioSerafim/Pacote-Notificacoes',
    title: 'Repositório Pacote-Notificacoes no GitHub',
    description: 'Sistema de notificações em JavaScript com templates reutilizáveis e variáveis dinâmicas (npm package).',
  },
  {
    name: 'TP2-APPOO — Engrenada Hero',
    href: 'https://github.com/OtavioSerafim/TP2-APPOO',
    title: 'Repositório TP2-APPOO no GitHub',
    description:
      'Protótipo de jogo rítmico em Python + pygame para a disciplina APPOO: arquitetura OOP, cenas, SQLite e gameplay com notas e ranking.',
  },
  {
    name: 'card-creator',
    href: 'https://github.com/OtavioSerafim/card-creator',
    title: 'Repositório card-creator no GitHub',
    description: 'Automação em Python: transforma PDF de especificação em issues no GitHub e GitHub Project v2.',
  },
  {
    name: 'Remote-WOL-ESP32',
    href: 'https://github.com/OtavioSerafim/Remote-WOL-ESP32',
    title: 'Repositório Remote-WOL-ESP32 no GitHub',
    description:
      'Firmware ESPHome para ESP32-S3: envia Wake-on-LAN na rede local ao receber HTTP pela tailnet Tailscale, sem abrir portas no roteador.',
  },
]

export const socials: Social[] = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/ot%C3%A1vio-serafim-9576132b2',
    ariaLabel: 'LinkedIn de Otávio Serafim',
    iconClass: 'bi bi-linkedin',
  },
  {
    label: 'GitHub',
    href: 'https://github.com/OtavioSerafim',
    ariaLabel: 'GitHub de Otávio Serafim',
    iconClass: 'bi bi-github',
  },
]
