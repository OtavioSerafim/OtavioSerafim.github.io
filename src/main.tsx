import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './App'
import { shouldHydrate } from './hydrate'
import './styles/themes.css'
import './styles/global.css'

const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

// dist/index.html chega com a landing pré-renderizada: em "/", hidrata.
// dist/404.html (ex.: /rpg aberta direto) e o dev server chegam com o #root vazio.
// /index.html chega pré-renderizado, mas o roteador redireciona: limpa e renderiza.
if (shouldHydrate(location.pathname, container.firstElementChild !== null)) {
  hydrateRoot(container, app)
} else {
  container.replaceChildren()
  createRoot(container).render(app)
}
