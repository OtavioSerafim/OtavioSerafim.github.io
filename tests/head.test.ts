import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, test } from 'vitest'

const read = (p: string) => readFileSync(resolve(__dirname, p), 'utf-8')
const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html')

const original = parse(read('fixtures/original-index.html'))
const current = parse(read('../index.html'))

const metaKey = (m: Element) =>
  m.getAttribute('name') ?? m.getAttribute('property') ?? m.getAttribute('http-equiv') ?? m.getAttribute('charset')

const link = (doc: Document, rel: string) =>
  doc.head.querySelector(`link[rel="${rel}"]`)

const jsonLd = (doc: Document) =>
  JSON.parse(doc.head.querySelector('script[type="application/ld+json"]')!.textContent!)

describe('index.html head', () => {
  test('title é idêntico', () => {
    expect(current.title).toBe(original.title)
  })

  test('todas as <meta> do original existem com o mesmo content', () => {
    const metas = [...original.head.querySelectorAll('meta')]
    expect(metas.length).toBeGreaterThan(0)
    for (const m of metas) {
      const key = metaKey(m)
      const found = [...current.head.querySelectorAll('meta')].find(
        (n) => metaKey(n) === key && n.getAttribute('content') === m.getAttribute('content'),
      )
      expect(found, `meta ${key}`).toBeDefined()
    }
  })

  test('canonical, icon e apple-touch-icon idênticos', () => {
    for (const rel of ['canonical', 'icon', 'apple-touch-icon']) {
      const a = link(original, rel)
      const b = link(current, rel)
      expect(a, rel).not.toBeNull()
      expect(b?.outerHTML, rel).toBe(a!.outerHTML)
    }
  })

  test('JSON-LD idêntico', () => {
    expect(jsonLd(current)).toEqual(jsonLd(original))
  })

  test('mantém DM Sans, Devicon e Bootstrap Icons e remove o Bootstrap', () => {
    const hrefs = [...current.head.querySelectorAll('link')].map((l) => l.getAttribute('href') ?? '')
    expect(hrefs.some((h) => h.includes('fonts.googleapis.com/css2?family=DM+Sans'))).toBe(true)
    expect(hrefs.some((h) => h.includes('devicon'))).toBe(true)
    expect(hrefs.some((h) => h.includes('bootstrap-icons'))).toBe(true)
    const refs = [...current.querySelectorAll('link[href], script[src]')].map(
      (e) => e.getAttribute('href') ?? e.getAttribute('src') ?? '',
    )
    expect(refs.some((r) => r.includes('bootstrap@'))).toBe(false)
  })

  test('tem #root vazio e carrega /src/main.tsx', () => {
    const root = current.getElementById('root')
    expect(root).not.toBeNull()
    expect(root!.childNodes.length).toBe(0)
    expect(current.querySelector('script[type="module"][src="/src/main.tsx"]')).not.toBeNull()
  })
})
