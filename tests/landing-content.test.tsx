import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeAll, expect, test } from 'vitest'
import { App } from '../src/App'
import fixtureHtml from './fixtures/original-index.html?raw'

let original: HTMLElement

beforeAll(() => {
  const doc = new DOMParser().parseFromString(fixtureHtml, 'text/html')
  doc.body.querySelectorAll('script').forEach((s) => s.remove())
  original = doc.body
})

afterEach(() => {
  delete document.documentElement.dataset.theme
})

function renderLanding() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>,
  ).container
}

const squash = (s: string | null) => (s ?? '').replace(/\s+/g, '')

const LINK_ATTRS = ['href', 'title', 'aria-label', 'target', 'rel'] as const

const linkSignature = (a: Element) => LINK_ATTRS.map((name) => `${name}=${a.getAttribute(name)}`).join('|')

test('texto visível idêntico ao original', () => {
  const container = renderLanding()
  expect(squash(container.textContent)).toBe(squash(original.textContent))
})

// O teste acima ignora espaços; este pega palavras juntadas ou partidas
// (ex.: um espaço perdido antes de <strong> numa quebra de linha do JSX).
const collapse = (s: string | null) => (s ?? '').replace(/\s+/g, ' ').trim()
const TEXT_SELECTORS = ['h1', 'h2', 'h3', 'p', 'footer span', 'a span'] as const

test('espaços entre palavras idênticos ao original', () => {
  const container = renderLanding()
  for (const sel of TEXT_SELECTORS) {
    const texts = (root: ParentNode) => [...root.querySelectorAll(sel)].map((el) => collapse(el.textContent))
    expect(texts(original).length, sel).toBeGreaterThan(0)
    expect(texts(container), sel).toEqual(texts(original))
  }
})

test('todos os links do original existem com href, title, aria-label, target e rel iguais', () => {
  const container = renderLanding()
  const rendered = [...container.querySelectorAll('a')].map(linkSignature)
  for (const a of original.querySelectorAll('a')) {
    expect(rendered).toContain(linkSignature(a))
  }
})

test('não há links a mais que no original', () => {
  const container = renderLanding()
  expect(container.querySelectorAll('a')).toHaveLength(original.querySelectorAll('a').length)
})

test('foto com alt, width e height iguais', () => {
  const container = renderLanding()
  const img = container.querySelector('img')!
  expect(img).toHaveAttribute('alt', 'Foto de Otávio Serafim')
  expect(img).toHaveAttribute('width', '720')
  expect(img).toHaveAttribute('height', '1080')
  expect(img).toHaveAttribute('fetchpriority', 'high')
  expect(img.getAttribute('src')).toMatch(/foto\.jpg$/)
})

test('ícones preservados', () => {
  const container = renderLanding()
  const renderedClasses = [...container.querySelectorAll('i')].map((i) => i.getAttribute('class'))
  const originalClasses = [...original.querySelectorAll('i')].map((i) => i.getAttribute('class'))
  expect(originalClasses.length).toBeGreaterThan(0)
  for (const cls of originalClasses) {
    expect(renderedClasses).toContain(cls)
  }

  for (const title of ['Site oficial do Ollama', 'Site oficial do ESPHome']) {
    const sel = `a[title="${title}"] svg path`
    const expected = original.querySelector(sel)!.getAttribute('d')
    const paths = container.querySelectorAll(sel)
    expect(paths).toHaveLength(1)
    expect(paths[0]!.getAttribute('d')).toBe(expected)
    expect(paths[0]!.closest('svg')).toHaveAttribute('aria-hidden', 'true')
  }
  expect(container.querySelectorAll('svg')).toHaveLength(original.querySelectorAll('svg').length)
})

test('IDs de heading e aria-labelledby preservados', () => {
  const container = renderLanding()
  for (const id of ['sobre-heading', 'ferramentas-heading', 'repos-heading', 'redes-heading']) {
    const heading = container.querySelector(`#${id}`)!
    expect(heading.tagName).toBe('H2')
    expect(heading.textContent).toBe(original.querySelector(`#${id}`)!.textContent)
    const section = container.querySelector(`section[aria-labelledby="${id}"]`)
    expect(section).not.toBeNull()
    expect(section).toContainElement(heading as HTMLElement)
  }
  expect(container.querySelector('header')).toHaveAttribute('aria-label', 'Apresentação')
})

test('landmarks do original: banner, main e contentinfo, com as seções dentro do main', () => {
  renderLanding()
  expect(screen.getByRole('banner', { name: 'Apresentação' })).toBeInTheDocument()
  expect(screen.getByRole('contentinfo')).toHaveTextContent('© 2026 Otávio Serafim')
  const main = screen.getByRole('main')
  expect(main.querySelectorAll('section')).toHaveLength(original.querySelectorAll('main section').length)
  expect(main.querySelector('header, footer')).toBeNull()
})
