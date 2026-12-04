# Migração do site pessoal para React: design

Data: 2026-12-04
Status: rascunho, aguardando aprovação

## Intenção e motivo

Hoje o site `otavioserafim.com.br` é um `index.html` único, publicado pelo GitHub Pages (repositório `OtavioSerafim/OtavioSerafim.github.io`). O site usa Bootstrap, Devicon e Bootstrap Icons por CDN. Todo o CSS está inline.

O Otávio quer transformar o site em uma **plataforma com várias páginas**. Cada página deve ter uma identidade visual própria. A troca entre páginas deve ter transições animadas, com a reatividade esperada de uma aplicação React. A próxima página planejada vai contextualizar uma sessão de RPG, com estética **cyberpunk preta e vermelha**.

Este trabalho constrói **somente a base**:

1. Migrar a landing atual para React, sem perder nenhuma informação.
2. Configurar o roteamento entre páginas.
3. Criar um sistema de temas por página.
4. Criar as transições animadas entre páginas.
5. Criar um esqueleto da página de RPG, com o tema cyberpunk e um texto provisório, para validar os itens 2, 3 e 4.
6. Configurar o deploy automático no GitHub Pages.

## Objetivos

- A landing em `/` mostra **exatamente o mesmo conteúdo** de hoje: textos, links, títulos dos links (`title`), `aria-label`, ícones, foto e rodapé.
- A landing mantém a identidade visual atual: fundo `#0d1117`, cards com glassmorphism, destaque `#6ea8fe` e fonte DM Sans. Ela ganha apenas estilizações e animações novas.
- O `<head>` mantém todo o SEO de hoje: title, description, canonical, Open Graph, Twitter Card, theme-color, favicon e JSON-LD. O texto dessas tags não muda.
- Uma rota `/rpg` mostra o esqueleto da página de RPG com o tema cyberpunk preto e vermelho.
- A navegação entre `/` e `/rpg` não recarrega a página. A página que sai faz uma animação de saída, e a página que entra faz uma animação de entrada.
- Quando alguém abre `otavioserafim.com.br/rpg` diretamente, a página de RPG é exibida, e não um erro 404.
- Um push na branch `main` faz o build e publica o site automaticamente.
- O domínio próprio (`CNAME`) continua funcionando.

## Fora do escopo

- O conteúdo real da página de RPG (cenário, facções, personagens, interatividade da sessão). Isso será um projeto separado.
- Meta tags de SEO específicas para páginas internas.
- Mudanças de texto, de estrutura de seções ou de links da landing.
- Funcionalidade de amigo secreto (já removida no working tree).

## Anti-objetivos (falha, mesmo que funcione tecnicamente)

- Qualquer informação da landing some ou muda de texto.
- O SEO da landing piora: tags removidas ou não presentes no HTML estático.
- O domínio próprio para de funcionar depois do deploy.
- Um tema vaza para o outro. Por exemplo, a landing fica com cor ou fonte vermelha depois de voltar da página de RPG.
- As animações deixam a página lenta ou ignoram a preferência `prefers-reduced-motion` do usuário.

## Restrições

- A hospedagem continua no GitHub Pages, que serve somente arquivos estáticos.
- O GitHub Pages não faz o build de projetos Vite. O build deve ser feito por um workflow do GitHub Actions.
- **Ação manual do Otávio:** em *Settings → Pages* do repositório, trocar *Source* de "Deploy from a branch" para "GitHub Actions".
- O GitHub Pages devolve 404 para rotas que não existem como arquivo. O build deve gerar um `404.html` que carrega a aplicação React. Assim, o GitHub Pages serve a aplicação em qualquer rota, e o React Router mostra a página correta. (A resposta HTTP dessas rotas internas é 404. Isso é aceitável porque as páginas internas não precisam de SEO.) Ver "Pré-renderização" para saber qual HTML vai no `404.html`.
- O repositório tem mudanças staged que não estão no último commit (remoção do amigo secreto e do `resultado.json`, e alteração do `.gitignore`). O Otávio deve fazer o commit dessas mudanças antes de o trabalho começar, para não misturar os dois assuntos.
- `participantes.csv` continua no `.gitignore` e não pode ir para o build.

## Abordagens consideradas

| Abordagem | Vantagens | Desvantagens |
|---|---|---|
| **1. Vite + React + React Router + Motion** (escolhida) | Caminho direto para transições entre páginas: o `AnimatePresence` do Motion anima a saída antes da troca de rota. Build estático simples. | O SEO fica somente no `index.html` estático. Isso não afeta a landing em `/`. |
| 2. Next.js com exportação estática | SEO pré-renderizado por página. | Animações de saída entre rotas no App Router exigem soluções improvisadas. Projeto mais pesado para o GitHub Pages. |
| 3. Astro com ilhas React | Ótimo SEO e View Transitions nativas. | O React fica restrito a ilhas. A página de RPG vai precisar de interatividade completa. |

**Decisão do Otávio:** abordagem 1.

## Decisões de implementação

As decisões marcadas *(proposta do Claude)* foram tomadas pelo Claude e apresentadas ao Otávio, que pode vetar.

### Stack

- **Vite + React + TypeScript** *(proposta do Claude: TypeScript)*.
- **React Router** no modo declarativo, pacote `react-router` (`BrowserRouter`, `Routes`, `Route`). URLs limpas, sem `#` *(proposta do Claude)*.
- **Motion** (antigo Framer Motion), importado de `motion/react`, para as transições de página e as animações internas.
- **CSS Modules + variáveis CSS por tema**. O Bootstrap sai do projeto. A grid e os utilitários que o Bootstrap fazia passam a ser CSS próprio *(proposta do Claude)*. O JavaScript do Bootstrap também sai, porque nenhum componente o usa.
- **Devicon e Bootstrap Icons** continuam por CDN no `index.html`. Assim, os ícones ficam idênticos aos de hoje *(proposta do Claude)*. Os SVGs inline do Ollama e do ESPHome viram componentes React com os mesmos paths.

### Estrutura proposta

```
/
├─ index.html                 # <head> atual completo (SEO, JSON-LD, fontes, CDNs) + <div id="root">
├─ public/
│  ├─ CNAME                   # otavioserafim.com.br
│  ├─ foto.jpg
│  └─ micro-chip.png
├─ src/
│  ├─ main.tsx                # BrowserRouter
│  ├─ App.tsx                 # AnimatePresence + Routes (chave = pathname)
│  ├─ styles/
│  │  ├─ global.css           # reset, base
│  │  └─ themes.css           # [data-theme="landing"] e [data-theme="cyberpunk"]
│  ├─ components/             # PageTransition, ícones SVG, peças reutilizáveis
│  ├─ data/
│  │  └─ landing.ts           # ferramentas, repositórios, redes sociais (texto idêntico ao atual)
│  └─ pages/
│     ├─ Home/                # landing migrada
│     └─ Rpg/                 # esqueleto cyberpunk
├─ .github/workflows/deploy.yml
└─ docs/superpowers/specs/…
```

O detalhamento interno de cada pasta fica a critério de quem implementar.

### Temas

- Cada página declara o seu tema. O tema ativo é aplicado como atributo `data-theme` no elemento `<html>` (ou `<body>`), para que a cor de fundo da página inteira também mude.
- `themes.css` define os tokens de cada tema: cores de fundo, superfície, borda, destaque, texto, fontes e brilho.
  - `landing`: os valores atuais (`--bg-deep: #0d1117`, `--accent: #6ea8fe`, glassmorphism, DM Sans).
  - `cyberpunk`: preto e vermelho, fonte display com aparência técnica ou futurista, e efeitos como glitch, scanlines e neon. A escolha exata de fontes e efeitos fica a critério de quem implementar, dentro dessa estética.
- Os componentes usam somente os tokens, nunca cores fixas. Isso evita que um tema vaze para o outro.
- A cor de fundo muda de forma suave durante a transição. Não pode haver um "flash" de cor errada.

### Transições entre páginas

- `AnimatePresence mode="wait"` envolve as `Routes`, que recebem `location` e `key={location.pathname}`.
- Cada página é envolvida por um componente `PageTransition` com `initial`, `animate` e `exit`.
- A transição pode ter caráter diferente conforme a página de destino. Por exemplo, ao entrar na página de RPG, um efeito de glitch ou corte; ao voltar para a landing, um fade suave. A coreografia exata fica a critério de quem implementar.
- O scroll volta ao topo na troca de página.
- Com `prefers-reduced-motion: reduce`, as transições ficam reduzidas a um fade curto (ou nenhuma animação). Usar `MotionConfig reducedMotion="user"` ou um ajuste equivalente.

### Landing: animações e estilizações novas

Os itens abaixo são permitidos e esperados. O conteúdo não muda.

- Manter a entrada em cascata atual (fade com deslocamento para cima, seção por seção), agora feita com Motion.
- Revelar as seções ao rolar a página.
- Microinterações de hover e foco nos cards, nas badges e nos links sociais (elevação, brilho na borda, leve escala).
- Detalhes visuais de fundo discretos (por exemplo, um gradiente ou um brilho sutil que se move), sem prejudicar a leitura nem o desempenho.
- O layout responsivo continua equivalente: foto e texto empilhados no celular e lado a lado no desktop; grid de repositórios com 1, 2 e 3 colunas; grid de ferramentas com `auto-fill, minmax(120px, 1fr)`; largura máxima do conteúdo de 900px.

### Pré-renderização da landing

**Decisão do Otávio:** o HTML estático publicado para `/` deve ter o conteúdo completo da landing, e não só o `<head>`. Assim, buscadores e bots que não executam JavaScript veem o mesmo conteúdo de hoje.

- No build, a rota `/` é renderizada para HTML (com `renderToString` e o roteador estático do React Router, ou com uma ferramenta equivalente). O resultado entra no `<div id="root">` de `dist/index.html`. A ferramenta fica a critério de quem implementar.
- No navegador, quando o `#root` já tem conteúdo, o React faz *hydrate* (`hydrateRoot`). Quando o `#root` está vazio, o React faz *render* (`createRoot`).
- O `dist/404.html` **não** recebe o HTML pré-renderizado da landing. Ele recebe o *shell* com o `<head>` completo e o `#root` vazio. Se recebesse a landing pré-renderizada, abrir `/rpg` diretamente causaria um erro de hidratação (HTML da landing, rota de RPG) e um flash do conteúdo errado.
- O HTML pré-renderizado precisa ser compatível com as animações de entrada. O texto deve estar presente no HTML, mesmo que comece invisível para a animação. Sem JavaScript, o conteúdo deve ficar visível; por exemplo, os estados iniciais escondidos são aplicados somente quando o JavaScript está ativo. A forma exata fica a critério de quem implementar.
- O `data-theme` correto deve estar aplicado antes da primeira pintura da tela, para não haver flash de tema errado. Isso vale tanto para `/` pré-renderizada quanto para `/rpg` aberta diretamente.
- Código que usa `window` ou `document` não pode rodar durante a pré-renderização.

### Acesso à página de RPG (easter egg)

**Decisão do Otávio:** a landing não ganha nenhum link visível para `/rpg`. O acesso é por um easter egg:

1. A landing tem um **ícone escondido**: discreto, fácil de não notar e sem texto. A posição e a forma do ícone ficam a critério de quem implementar. O ícone deve combinar com o visual atual e não chamar atenção (por exemplo, baixa opacidade, em um canto ou no rodapé).
2. Ao clicar no ícone, abre uma **caixa de texto sem nenhum contexto**: sem título, sem rótulo visível, sem dica e sem placeholder explicativo.
3. Quando o texto digitado for **"Fantasma"**, o site navega para `/rpg` com a transição animada.

Detalhes *(proposta do Claude)*:

- A comparação ignora maiúsculas e minúsculas e espaços nas pontas ("fantasma", " FANTASMA " funcionam).
- A navegação acontece assim que o texto bate, sem precisar de Enter. O Enter com o texto correto também funciona.
- Texto errado não gera nenhuma resposta nem mensagem de erro. A caixa simplesmente continua aberta.
- `Esc`, ou um clique fora da caixa, fecha a caixa e limpa o texto.
- O ícone e a caixa têm `aria-label` neutro para acessibilidade, sem revelar o segredo (por exemplo, sem a palavra "RPG" ou "Fantasma").
- O ícone e a caixa não adicionam nenhum texto visível à landing. O teste de conteúdo da landing deve aceitar esses dois elementos como os únicos acréscimos.
- A palavra "Fantasma" fica no código do cliente. Isso é aceitável: é um easter egg, não uma proteção de acesso. A página `/rpg` continua acessível pela URL.

### Página de RPG (esqueleto)

- Rota `/rpg`, tema `cyberpunk`.
- Título e um texto provisório, claramente marcados como provisórios.
- Pelo menos um link de volta para a landing, para testar a transição nos dois sentidos.
- Deve demonstrar que o tema funciona: fundo preto, destaque vermelho, fonte própria e pelo menos um efeito característico (glitch, neon ou scanlines).

### Rota inexistente

- Qualquer caminho que não exista (por exemplo, `/xyz`) redireciona para `/` *(proposta do Claude)*.

### Deploy

- `.github/workflows/deploy.yml`: executa em push para `main` e também manualmente (`workflow_dispatch`). Instala as dependências, faz o build (incluindo a pré-renderização e a geração do `404.html`) e publica com as actions oficiais do GitHub Pages (`upload-pages-artifact` e `deploy-pages`).
- `public/CNAME` vai para `dist/` automaticamente.
- `.gitignore` adiciona `node_modules/` e `dist/`.

### Verificação

- `npm run build` e a checagem de tipos passam sem erros.
- Um teste automatizado (Vitest + Testing Library) renderiza a landing e confirma a presença de todos os textos, links (`href`), `title` e `aria-label` que existem no `index.html` atual. Esse teste protege o objetivo principal: não perder informação *(proposta do Claude)*.
- Para comparar, quem implementar guarda uma cópia do `index.html` original fora da raiz (por exemplo, em um fixture de teste), porque a raiz passa a ter o template do Vite.
- Um teste confirma que `/rpg` renderiza o esqueleto e que uma rota inexistente vai para `/`.
- Um teste do easter egg: o clique no ícone abre a caixa; "Fantasma" (com variações de maiúsculas e espaços) navega para `/rpg`; texto errado não navega; `Esc` fecha a caixa.
- Um teste ou verificação do build confirma que `dist/index.html` contém o conteúdo da landing (por exemplo, o nome completo e os títulos das seções) e que `dist/404.html` tem o `#root` vazio e o `<head>` completo.
- Verificação manual no navegador (`npm run dev` e `npm run preview`): transição nos dois sentidos (ida pelo easter egg, volta pelo link), `/rpg` aberta diretamente, tema sem vazamento, ausência de erro de hidratação no console, celular e desktop.

### Fluxo de trabalho e virada do deploy

- O trabalho é feito em uma branch nova (por exemplo, `feat/react-migration`), não diretamente na `main`.
- O Otávio decide quando fazer o merge.
- **Ordem da virada** *(proposta do Claude)*. Depois do merge, a raiz da `main` passa a ter o template do Vite, que não funciona sem build. Se o GitHub Pages ainda servir a branch diretamente, o site fica em branco. Por isso, a ordem é:
  1. Em *Settings → Pages*, trocar *Source* para "GitHub Actions".
  2. Fazer o merge na `main`. O workflow faz o build e publica. Se o workflow não executar sozinho, executar manualmente com `workflow_dispatch`.
  3. Conferir em *Settings → Pages* que o domínio próprio `otavioserafim.com.br` continua configurado, e que o site abre em `/` e em `/rpg`.
- Entre o passo 1 e o passo 2, o site pode ficar fora do ar por alguns minutos. Isso é aceitável.

## A critério de quem implementar

- Fontes e efeitos exatos do tema cyberpunk.
- Coreografia exata de cada transição e duração das animações.
- Detalhes visuais de fundo da landing.
- Organização interna dos componentes e nomes de arquivos.
- Ferramenta de lint e formatação.
