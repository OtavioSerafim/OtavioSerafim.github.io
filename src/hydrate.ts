/**
 * Decide se o cliente hidrata o #root ou renderiza do zero.
 * Só "/" chega pré-renderizado e bate com o que o roteador desenha.
 * O GitHub Pages também serve dist/index.html em /index.html, mas lá o
 * roteador desenha um <Navigate>: hidratar daria erro de hidratação.
 */
export function shouldHydrate(pathname: string, hasContent: boolean): boolean {
  return hasContent && pathname === '/'
}
