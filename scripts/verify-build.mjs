// Verifica a saída do build: landing pré-renderizada em dist/index.html,
// shell vazio em dist/404.html, arquivos públicos e ausência de lixo.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const read = (p) => readFileSync(join(dist, p), 'utf-8')

const index = read('index.html')
const notFound = read('404.html')

const head = (html) => {
  const start = html.indexOf('<head>')
  const end = html.indexOf('</head>')
  assert.ok(start !== -1 && end > start, 'documento sem <head>')
  return html.slice(start, end)
}

/** Conteúdo do <div id="root">: do marcador de abertura até o último </div> antes de </body>. */
const rootContent = (html) => {
  const marker = '<div id="root">'
  const start = html.indexOf(marker)
  assert.ok(start !== -1, 'documento sem <div id="root">')
  const bodyEnd = html.indexOf('</body>')
  const end = html.lastIndexOf('</div>', bodyEnd)
  assert.ok(end >= start + marker.length, 'fechamento do #root não encontrado')
  return html.slice(start + marker.length, end)
}

let checks = 0
const check = (name, fn) => {
  fn()
  checks++
  console.log(`ok - ${name}`)
}

const landing = rootContent(index)

check('dist/index.html tem a landing dentro do #root', () => {
  for (const text of [
    'Otávio Serafim de Souza Matos',
    'Principais repositórios',
    'Pacote-Notificacoes',
    '© 2026 Otávio Serafim',
  ]) {
    assert.ok(landing.includes(text), `faltando no #root: ${text}`)
  }
})

check('dist/404.html tem o #root vazio e o mesmo <head>', () => {
  assert.ok(notFound.includes('<div id="root"></div>'), '#root do 404.html não está vazio')
  assert.equal(head(notFound), head(index))
})

check('os dois arquivos têm o script de tema e o JSON-LD', () => {
  for (const [name, html] of [['index.html', index], ['404.html', notFound]]) {
    assert.ok(html.includes("document.documentElement.dataset.theme="), `${name} sem script de tema`)
    assert.ok(html.includes('<script type="application/ld+json">'), `${name} sem JSON-LD`)
    assert.ok(html.includes('"@id": "https://otavioserafim.com.br/#person"'), `${name} com JSON-LD incompleto`)
  }
})

check('dist/index.html tem o <noscript> que mostra [data-reveal]', () => {
  assert.ok(
    head(index).includes(
      '<noscript><style>[data-reveal]{opacity:1!important;transform:none!important}</style></noscript>',
    ),
    '<noscript> com a regra de [data-reveal] ausente do <head>',
  )
})

check('todo elemento escondido pelo Motion no HTML pré-renderizado tem data-reveal', () => {
  const tags = [...landing.matchAll(/<([a-zA-Z][\w-]*)\b([^>]*)>/g)]
  let hidden = 0
  for (const [tag, , attrs] of tags) {
    const style = attrs.match(/\bstyle="([^"]*)"/)?.[1] ?? ''
    const hides = /(^|;)\s*opacity:\s*0(?![.\d])/.test(style) || /(^|;)\s*transform:\s*(?!none)/.test(style)
    if (!hides) continue
    hidden++
    assert.match(attrs, /\sdata-reveal(=|\s|$)/, `elemento escondido sem data-reveal: ${tag}`)
  }
  assert.ok(hidden > 0, 'nenhum elemento com estado inicial escondido; a checagem não testou nada')
})

check('as classes de CSS Modules do HTML pré-renderizado existem no CSS do build', () => {
  const assets = join(dist, 'assets')
  const css = readdirSync(assets)
    .filter((f) => f.endsWith('.css'))
    .map((f) => readFileSync(join(assets, f), 'utf-8'))
    .join('\n')
  const defined = new Set([...css.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]))
  // Classes globais de bibliotecas carregadas por CDN (Bootstrap Icons e Devicon).
  const external = (c) => c === 'bi' || c.startsWith('bi-') || c.startsWith('devicon-') || c === 'colored'
  const used = new Set(
    [...landing.matchAll(/\sclass="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/).filter(Boolean)),
  )
  assert.ok(used.size > 0, 'nenhuma classe no HTML pré-renderizado')
  const missing = [...used].filter((c) => !external(c) && !defined.has(c))
  assert.deepEqual(missing, [], 'classes sem definição no CSS do build')
})

check('arquivos públicos copiados e participantes.csv ausente', () => {
  for (const f of ['CNAME', 'foto.jpg', 'micro-chip.png']) {
    assert.ok(existsSync(join(dist, f)), `faltando dist/${f}`)
  }
  assert.ok(!existsSync(join(dist, 'participantes.csv')), 'dist/participantes.csv não pode existir')
})

check('dist-ssr/ foi removida', () => {
  assert.ok(!existsSync(join(root, 'dist-ssr')), 'dist-ssr/ ainda existe')
})

console.log(`\n${checks} verificações passaram`)
