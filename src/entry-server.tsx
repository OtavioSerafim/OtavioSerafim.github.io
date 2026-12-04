import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { App } from './App'

/** Renderiza a rota para HTML no build (pré-renderização). Não roda no navegador. */
export function render(url: string): string {
  return renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  )
}
