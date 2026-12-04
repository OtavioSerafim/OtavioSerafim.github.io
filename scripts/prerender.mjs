// Pré-renderiza "/" em dist/index.html e grava o shell vazio em dist/404.html.
// Roda depois de `vite build` (cliente) e `vite build --ssr` (dist-ssr/).
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const distSsr = join(root, 'dist-ssr')
const indexPath = join(dist, 'index.html')
const placeholder = '<div id="root"></div>'

try {
  const template = readFileSync(indexPath, 'utf-8')
  if (!template.includes(placeholder)) {
    throw new Error(`dist/index.html não contém ${placeholder}`)
  }

  // GitHub Pages serve 404.html para qualquer caminho sem arquivo (ex.: /rpg).
  // Ele recebe o template sem alterações: <head> completo e #root vazio.
  writeFileSync(join(dist, '404.html'), template)

  const { render } = await import(pathToFileURL(join(distSsr, 'entry-server.js')).href)
  const html = render('/')
  writeFileSync(indexPath, template.replace(placeholder, () => `<div id="root">${html}</div>`))
  console.log('prerender: dist/index.html (/) e dist/404.html (shell vazio)')
} finally {
  rmSync(distSsr, { recursive: true, force: true })
}
