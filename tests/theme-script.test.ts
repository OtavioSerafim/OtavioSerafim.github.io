import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test } from 'vitest'
import { themeForPath } from '../src/routes'

const html = readFileSync(resolve(__dirname, '../index.html'), 'utf-8')
const doc = new DOMParser().parseFromString(html, 'text/html')
const inline = [...doc.head.querySelectorAll('script')].filter(
  (s) => !s.hasAttribute('src') && !s.hasAttribute('type'),
)

test('o <head> tem exatamente um script de tema inline', () => {
  expect(inline).toHaveLength(1)
})

test.each(['/', '/rpg', '/rpg/', '/RPG', '/Rpg/', '/xyz', '/rpgx'])('script de tema em %s bate com themeForPath', (pathname) => {
  const code = inline[0]!.textContent!
  const fakeDocument = { documentElement: { dataset: {} as Record<string, string> } }
  new Function('document', 'location', code)(fakeDocument, { pathname })
  expect(fakeDocument.documentElement.dataset.theme).toBe(themeForPath(pathname))
})

test('o script de tema vem antes de qualquer folha de estilo', () => {
  const all = [...doc.head.children]
  const scriptIdx = all.indexOf(inline[0]!)
  const firstStyle = all.findIndex((e) => e.matches('link[rel="stylesheet"], style'))
  expect(scriptIdx).toBeLessThan(firstStyle)
})

test.each(['/RPG', '/Rpg/'])('%s usa o tema cyberpunk, como o roteador (sem diferenciar maiúsculas)', (pathname) => {
  expect(themeForPath(pathname)).toBe('cyberpunk')
})
