# Migração para React: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrar a landing estática para Vite + React, sem perder informação. Adicionar roteamento com temas por página, transições animadas, um easter egg que leva a `/rpg`, pré-renderização de `/` e deploy pelo GitHub Actions.

**Architecture:** O app tem um componente `App`, que contém `AnimatePresence` e `Routes`. O `App` é montado por `BrowserRouter` no cliente (`main.tsx`) e por `StaticRouter` na pré-renderização (`entry-server.tsx`). Cada página se envolve em `PageTransition`. Esse componente aplica o tema (`data-theme` em `<html>`) e as animações de entrada e saída. No build: build do cliente, build SSR e um script que injeta o HTML de `/` em `dist/index.html` e grava o shell vazio em `dist/404.html`.

**Tech Stack:** Node 24, Vite 8, React 19, TypeScript, React Router 8 (pacote `react-router`, modo declarativo), Motion 14 (`motion/react`), CSS Modules, Vitest 5, Testing Library, jsdom.

**Spec:** `docs/superpowers/specs/2026-12-04-react-migration-design.md`

## Global Constraints

- Nenhum texto, `href`, `title`, `aria-label`, `alt` ou ícone da landing muda. O `index.html` original fica guardado em `tests/fixtures/original-index.html` e é a referência.
- O `<head>` mantém, com o mesmo texto: title, todas as `<meta>`, canonical, favicon e apple-touch-icon, o JSON-LD, preconnects, DM Sans, Devicon e Bootstrap Icons. Saem somente o CSS e o JS do Bootstrap.
- Os tokens do tema `landing` são os valores atuais: `--bg-deep: #0d1117`, `--bg-card: rgba(22, 27, 34, 0.6)`, `--border-subtle: rgba(255, 255, 255, 0.08)`, `--border-hover: rgba(110, 168, 254, 0.5)`, `--accent: #6ea8fe`, `--accent-hover: #9ec5fe`, `--text-muted: rgba(255, 255, 255, 0.6)`, texto `#e6edf3`, fonte `'DM Sans'`.
- O tema `cyberpunk` é preto e vermelho. Componentes usam somente variáveis CSS, nunca cores fixas.
- Nomes de tema: `'landing'` e `'cyberpunk'`. Rotas: `/` (landing) e `/rpg`. Qualquer outra rota redireciona para `/`.
- Palavra secreta: `Fantasma`. A comparação ignora maiúsculas e minúsculas e espaços nas pontas.
- `prefers-reduced-motion` é respeitado (`MotionConfig reducedMotion="user"`).
- `participantes.csv` nunca entra em `public/` nem em `dist/`.
- Todo o trabalho fica na branch `feat/react-migration`. Os commits terminam com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **`/rpg` aberta diretamente** (via `404.html`): o tema `cyberpunk` aparece já na primeira pintura, sem flash da landing e sem erro de hidratação. É testado na Task 2 (script de tema) e na Task 5 (`verify-build`).
2. **Botão voltar do navegador depois do easter egg:** o tema volta para `landing` e a landing reaparece. É testado na Task 2.
3. **Navegação rápida durante uma transição** (ir e voltar antes do fim da saída): a página final correta aparece, sem tela em branco. É testado na Task 2.
4. **JavaScript desativado em `/`:** o conteúdo pré-renderizado fica visível, apesar dos estados iniciais invisíveis das animações. É testado na Task 5 (`verify-build`).
5. **Texto colado ou com variações na caixa secreta** (" FANTASMA ", colar "fantasma"): navega. "Fantasmas" e "fantasm" não navegam. É testado na Task 4.

---

### Task 1: Base do projeto Vite + React + testes, com o `<head>` preservado

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json` (e os tsconfigs que o template do Vite trouxer), `src/main.tsx`, `src/App.tsx` (temporário), `src/vite-env.d.ts`, `tests/setup.ts`, `tests/head.test.ts`, `tests/fixtures/original-index.html`
- Move: `foto.jpg`, `micro-chip.png`, `CNAME` → `public/`
- Modify: `index.html` (vira o template do Vite), `.gitignore`

**Interfaces:**
- Produces: scripts npm `dev`, `build`, `preview`, `test` (`vitest run`), `typecheck`. `tests/setup.ts` importa `@testing-library/jest-dom/vitest` e define `MotionGlobalConfig.skipAnimations = true` (importado de `motion`). O Vitest roda com `environment: 'jsdom'`.

- [ ] **Step 1: Guardar o original.** Rodar `git show main:index.html > tests/fixtures/original-index.html`.

- [ ] **Step 2: Gerar o projeto.** Rodar `npm create vite@latest` com o template `react-ts` no scratchpad. Copiar para a raiz `package.json`, os `tsconfig*.json`, `vite.config.ts` e `src/vite-env.d.ts`. Não copiar CSS, assets ou `App.css` de exemplo. Instalar `react-router`, `motion` e, como devDependencies, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event` e `@testing-library/jest-dom`. Configurar `test` no `vite.config.ts` (`environment: 'jsdom'`, `setupFiles: ['tests/setup.ts']`, `include: ['tests/**/*.test.{ts,tsx}']`).

- [ ] **Step 3: Escrever o teste do `<head>`** em `tests/head.test.ts`. O teste lê `index.html` e o fixture com `fs` e faz o parse com `DOMParser`.
  - `test('title é idêntico')`
  - `test('todas as <meta> do original existem com o mesmo content')`: para cada `meta` do original, existe no novo uma `meta` com o mesmo `name`, `property` ou `http-equiv` e o mesmo `content`.
  - `test('canonical, icon e apple-touch-icon idênticos')`
  - `test('JSON-LD idêntico')`: `JSON.parse` dos dois e `expect(novo).toEqual(original)`.
  - `test('mantém DM Sans, Devicon e Bootstrap Icons e remove o Bootstrap')`: os hrefs das fontes, do devicon e de `bootstrap-icons` estão presentes. Nenhum `link` ou `script` com `bootstrap@` (o CSS e o JS do framework).
  - `test('tem #root vazio e carrega /src/main.tsx')`

- [ ] **Step 4: Rodar `npm test`.** Expected: FAIL (o `index.html` ainda é o original, com Bootstrap e sem `#root`).

- [ ] **Step 5: Transformar o `index.html` em template.** Manter o `<head>` original sem as tags do Bootstrap. Trocar o `<body>` por `<div id="root"></div>` e `<script type="module" src="/src/main.tsx"></script>`. Colocar `data-theme="landing"` em `<html>`. Mover os assets para `public/`. `App.tsx` temporário renderiza `null`. `main.tsx` faz `createRoot` + `<BrowserRouter><App/></BrowserRouter>`. No `.gitignore`, adicionar `node_modules/`, `dist/` e `dist-ssr/`, mantendo `participantes.csv`.

- [ ] **Step 6: Verificar.** Rodar `npm test && npm run typecheck && npm run build`. Expected: tudo passa. `dist/CNAME` contém `otavioserafim.com.br`.

- [ ] **Step 7: Commit.** `git add -A && git commit -m "chore: scaffold Vite + React + Vitest, preserve original head"`. Antes, conferir com `git status` que `participantes.csv` não entrou.

---

### Task 2: Roteamento, temas e transições, com o esqueleto da página de RPG

**Files:**
- Create: `src/routes.ts`, `src/theme/useTheme.ts`, `src/styles/global.css`, `src/styles/themes.css`, `src/components/PageTransition.tsx`, `src/components/ScrollToTop.tsx`, `src/pages/Home/Home.tsx` (temporário: só um `<h1>` com o nome), `src/pages/Rpg/Rpg.tsx`, `src/pages/Rpg/Rpg.module.css`, `tests/routing.test.tsx`, `tests/theme-script.test.ts`
- Modify: `src/App.tsx`, `src/main.tsx` (importa `global.css` e `themes.css`), `index.html` (script de tema no `<head>`)

**Interfaces:**
- Produces:
  - `src/routes.ts`: `export type ThemeName = 'landing' | 'cyberpunk'` e `export function themeForPath(pathname: string): ThemeName`. Retorna `'cyberpunk'` se e somente se `pathname` casa com `/^\/rpg\/?$/`.
  - `src/theme/useTheme.ts`: `export function useTheme(theme: ThemeName): void`. Grava `document.documentElement.dataset.theme` em um layout effect (não roda no servidor).
  - `src/components/PageTransition.tsx`: `export function PageTransition(props: { theme: ThemeName; variant?: 'fade' | 'glitch'; children: React.ReactNode }): JSX.Element`. Chama `useTheme(theme)` e renderiza um `motion.main` (ou `motion.div`) com `initial`, `animate` e `exit` conforme o `variant`.
  - `src/App.tsx`: `export function App(): JSX.Element`. Contém `MotionConfig reducedMotion="user"`, `ScrollToTop` e `AnimatePresence mode="wait"` em volta de `<Routes location={location} key={location.pathname}>`. As rotas são: `/` → `Home`, `/rpg` → `Rpg`, `*` → `<Navigate to="/" replace />`.
  - `Rpg` usa `<PageTransition theme="cyberpunk" variant="glitch">`, tem um `<h1>` e um texto marcado como provisório e um `<Link to="/">` com o texto `Voltar`.

- [ ] **Step 1: Escrever `tests/routing.test.tsx`.** Cada teste renderiza `<MemoryRouter initialEntries={[...]}><App/></MemoryRouter>`.
  - `test('/ mostra a landing e aplica data-theme landing')`: nome visível, `document.documentElement.dataset.theme === 'landing'`.
  - `test('/rpg mostra o esqueleto e aplica data-theme cyberpunk')`
  - `test('/rpg/ com barra final também abre o RPG')`
  - `test('rota inexistente /xyz redireciona para a landing')`
  - `test('link Voltar no RPG leva à landing e troca o tema')`: `userEvent.click`, depois `findBy...` do nome e o tema `landing`.
  - `test('voltar no histórico depois de ir ao RPG restaura landing')`: renderizar, dentro do `MemoryRouter` e ao lado de `<App/>`, um helper de teste que captura `useNavigate()`. Chamar `navigate('/rpg')` e depois `navigate(-1)` dentro de `act`. Expected: landing e tema `landing`. O mesmo helper serve para o teste seguinte.
  - `test('navegação rápida ida e volta termina na página certa')`: `navigate('/rpg')` seguido imediatamente de `navigate('/')`. Expected: a landing está no documento, o RPG não está, e o tema é `landing`.

- [ ] **Step 2: Escrever `tests/theme-script.test.ts`.** O teste extrai o conteúdo do `<script>` sem `src` e sem `type` do `<head>` do `index.html`. Para cada caminho em `['/', '/rpg', '/rpg/', '/xyz', '/rpgx']`, executa o script com `new Function('document', 'location', code)`, passando um `document` falso (`{ documentElement: { dataset: {} } }`) e `{ pathname }`. Expected: `dataset.theme === themeForPath(pathname)`.

- [ ] **Step 3: Rodar `npm test`.** Expected: FAIL nos testes novos.

- [ ] **Step 4: Implementar** `routes.ts`, `useTheme`, `PageTransition`, `ScrollToTop` (rola para o topo quando o `pathname` muda), `App`, `Home` temporária e `Rpg`. Adicionar ao `<head>` o script síncrono (antes dos estilos):
  ```html
  <script>document.documentElement.dataset.theme=/^\/rpg\/?$/.test(location.pathname)?'cyberpunk':'landing'</script>
  ```
  `themes.css` define `[data-theme="landing"]` com os tokens das Global Constraints e `[data-theme="cyberpunk"]` com a paleta preta e vermelha e uma fonte display (carregada no `<head>` junto da DM Sans). `global.css` aplica `background-color: var(--bg-deep)`, a cor do texto e a fonte no `body`, com `transition: background-color` para a troca suave de tema. O esqueleto do RPG mostra pelo menos um efeito característico (glitch, neon ou scanlines).

- [ ] **Step 5: Rodar `npm test && npm run typecheck`.** Expected: PASS.

- [ ] **Step 6: Commit.** `git commit -m "feat: routing, per-page themes, page transitions and RPG skeleton"`

---

### Task 3: Migrar a landing com o conteúdo idêntico, mais estilos e animações

**Files:**
- Create: `src/data/landing.ts`, `src/components/icons/OllamaIcon.tsx`, `src/components/icons/EsphomeIcon.tsx`, `src/pages/Home/Home.module.css`, `src/pages/Home/{Hero,About,Tools,Repos,Socials}.tsx` (com CSS Modules próprios se fizer sentido), `tests/landing-content.test.tsx`
- Modify: `src/pages/Home/Home.tsx`

**Interfaces:**
- Consumes: `PageTransition` (`theme="landing"`, `variant="fade"`), da Task 2.
- Produces:
  - `src/data/landing.ts` exporta `tools: Tool[]`, `repos: Repo[]` e `socials: Social[]`, com os textos copiados do original.
    - `type Tool = { name: string; href: string; title: string; icon: { kind: 'devicon' | 'bi'; className: string } | { kind: 'svg'; Component: React.FC } }`
    - `type Repo = { name: string; href: string; title: string; description: string }`
    - `type Social = { label: string; href: string; ariaLabel: string; iconClass: string }`
  - `Home` renderiza, nesta ordem: o header (hero), as seções Sobre, Linguagens e ferramentas, Principais repositórios e Redes sociais, e o footer. Os IDs `sobre-heading`, `ferramentas-heading`, `repos-heading` e `redes-heading` e os `aria-labelledby` são mantidos. Elementos animados recebem o atributo `data-reveal` (usado na Task 5).

- [ ] **Step 1: Escrever `tests/landing-content.test.tsx`.** O teste renderiza `/` em `MemoryRouter` e faz o parse do `<body>` do fixture.
  - `test('texto visível idêntico ao original')`: `textContent` do `<body>` do fixture (sem `<script>`) e `textContent` do container renderizado, ambos com todos os espaços removidos (`.replace(/\s+/g, '')`), devem ser iguais.
  - `test('todos os links do original existem com href, title, aria-label, target e rel iguais')`: para cada `<a>` do fixture, existe um `<a>` renderizado com os mesmos atributos.
  - `test('não há links a mais que no original')`: a contagem de `<a>` é igual.
  - `test('foto com alt, width e height iguais')`: `alt="Foto de Otávio Serafim"`, `width="720"`, `height="1080"`. O `src` termina com `foto.jpg`.
  - `test('ícones preservados')`: o conjunto de classes `devicon-*` e `bi-*` do fixture (o atributo `class` de cada `<i>`) está contido nas classes dos `<i>` renderizados. Existem 2 `<svg>` dentro dos links Ollama e ESPHome, com o mesmo `d` do original.
  - `test('IDs de heading e aria-labelledby preservados')`

- [ ] **Step 2: Rodar `npm test -- landing-content`.** Expected: FAIL.

- [ ] **Step 3: Implementar a landing.** Usar CSS Modules e os tokens do tema. Recriar o layout das Global Constraints: largura máxima de 900px; foto e texto empilhados e centralizados no celular e lado a lado a partir de 768px; tamanhos da foto (200×280, 220×320 a partir de 768px, 240×360 a partir de 992px); grid de ferramentas `repeat(auto-fill, minmax(120px, 1fr))`; repositórios em 1, 2 e 3 colunas (base, ≥768px, ≥992px). Animações com Motion:
  - entrada em cascata do header e das seções (fade + `y: 16`, atraso de 0,1s entre elas, como hoje);
  - `whileInView` nas seções abaixo da dobra;
  - hover e foco com elevação e brilho de borda em cards, badges e links sociais;
  - um detalhe de fundo discreto, a critério de quem implementar.

- [ ] **Step 4: Rodar `npm test && npm run typecheck`.** Expected: PASS, incluindo os testes da Task 2.

- [ ] **Step 5: Commit.** `git commit -m "feat: migrate landing to React with identical content and new animations"`

---

### Task 4: Easter egg "Fantasma"

**Files:**
- Create: `src/pages/Home/secret.ts`, `src/pages/Home/GhostTrigger.tsx`, `src/pages/Home/GhostTrigger.module.css`, `tests/ghost.test.tsx`
- Modify: `src/pages/Home/Home.tsx` (monta o `GhostTrigger`), `tests/landing-content.test.tsx` (se precisar ignorar o botão)

**Interfaces:**
- Produces:
  - `src/pages/Home/secret.ts`: `export function matchesSecret(input: string): boolean`. Retorna `input.trim().toLowerCase() === 'fantasma'`.
  - `GhostTrigger`: um `<button>` sem texto, com `aria-label="Abrir"` e um ícone discreto. Ao clicar, abre um `<input>` sem label visível, sem placeholder, com `aria-label="Campo"` e `autocomplete="off"`. A cada mudança, se `matchesSecret`, chama `navigate('/rpg')`. `Esc` ou clique fora fecha a caixa e limpa o texto.

- [ ] **Step 1: Escrever `tests/ghost.test.tsx`.**
  - `test.each(['Fantasma', 'fantasma', ' FANTASMA '])('matchesSecret(%j) é true')`
  - `test.each(['Fantasmas', 'fantasm', '', 'rpg'])('matchesSecret(%j) é false')`
  - `test('a caixa começa fechada e abre ao clicar no botão')`: `queryByRole('textbox')` é null. Depois do clique em `getByRole('button', { name: 'Abrir' })`, o textbox aparece com foco.
  - `test('digitar Fantasma navega para /rpg sem Enter')`: `userEvent.type`, depois `findBy` do conteúdo do RPG e o tema `cyberpunk`.
  - `test('colar fantasma navega')`: `userEvent.paste('fantasma')`.
  - `test('texto errado não navega nem mostra mensagem')`: depois de digitar `Fantasm`, a landing continua e o textbox continua aberto. O texto da página é o da landing mais nada.
  - `test('Esc fecha e limpa')`: depois de reabrir, o valor está vazio.
  - `test('o botão e a caixa não revelam o segredo')`: nenhum atributo do botão ou do input contém `rpg` ou `fantasma` (case-insensitive).

- [ ] **Step 2: Rodar `npm test -- ghost`.** Expected: FAIL.

- [ ] **Step 3: Implementar `matchesSecret` e `GhostTrigger`.** Posição e ícone a critério de quem implementar: baixa opacidade, em um canto ou no rodapé, combinando com o tema `landing`. A caixa abre e fecha com uma animação curta.

- [ ] **Step 4: Rodar `npm test && npm run typecheck`.** Expected: PASS. O teste de conteúdo da landing continua passando: o botão não tem texto, e o input não adiciona `textContent`.

- [ ] **Step 5: Commit.** `git commit -m "feat: hidden Fantasma easter egg leading to /rpg"`

---

### Task 5: Pré-renderização de `/` e `404.html` com shell vazio

**Files:**
- Create: `src/entry-server.tsx`, `scripts/prerender.mjs`, `scripts/verify-build.mjs`
- Modify: `src/main.tsx`, `package.json` (scripts), `index.html` (`<noscript>`)

**Interfaces:**
- Consumes: `App` (Task 2).
- Produces:
  - `src/entry-server.tsx`: `export function render(url: string): string`. Retorna `renderToString(<StaticRouter location={url}><App/></StaticRouter>)`. `StaticRouter` vem de `react-router`.
  - `src/main.tsx`: se `#root` tem filhos elementos, usa `hydrateRoot`; senão, usa `createRoot().render`.
  - Scripts npm:
    - `build:client`: `vite build`
    - `build:server`: `vite build --ssr src/entry-server.tsx --outDir dist-ssr`
    - `prerender`: `node scripts/prerender.mjs`
    - `build`: `npm run typecheck && npm run build:client && npm run build:server && npm run prerender`
    - `verify:build`: `node scripts/verify-build.mjs`

- [ ] **Step 1: Escrever `scripts/verify-build.mjs`** com `node:assert/strict`. O script lê `dist/index.html` e `dist/404.html` e confere:
  - `dist/index.html` contém `Otávio Serafim de Souza Matos`, `Principais repositórios`, `Pacote-Notificacoes` e `© 2026 Otávio Serafim` **dentro** de `<div id="root">`;
  - `dist/404.html` contém `<div id="root"></div>` (vazio) e o mesmo `<head>` de `dist/index.html` (comparar o trecho entre `<head>` e `</head>`);
  - os dois arquivos contêm o script de tema e o JSON-LD;
  - `dist/index.html` contém o `<noscript>` com a regra que torna `[data-reveal]` visível;
  - existem `dist/CNAME`, `dist/foto.jpg` e `dist/micro-chip.png`, e **não** existe `dist/participantes.csv`;
  - não existe `dist-ssr/` (o prerender a remove).

- [ ] **Step 2: Rodar `npm run build:client && npm run verify:build`.** Expected: FAIL (sem conteúdo pré-renderizado).

- [ ] **Step 3: Implementar.**
  - `prerender.mjs`: lê `dist/index.html` (template com os assets do build) e grava uma cópia sem alterações como `dist/404.html`. Faz `import()` de `dist-ssr/entry-server.js`, chama `render('/')`, substitui `<div id="root"></div>` por `<div id="root">${html}</div>` e grava `dist/index.html`. Remove `dist-ssr/`.
  - No `<head>` do `index.html` (fonte), adicionar `<noscript><style>[data-reveal]{opacity:1!important;transform:none!important}</style></noscript>`.
  - `main.tsx`: escolher entre `hydrateRoot` e `createRoot` como nas Interfaces.

- [ ] **Step 4: Rodar `npm run build && npm run verify:build && npm test`.** Expected: PASS.

- [ ] **Step 5: Verificar a hidratação.** Rodar `npm run preview`. Abrir `/` e `/rpg` no navegador. Expected: nenhum erro de hidratação no console. Em `/rpg`, sem flash da landing. Em `/`, com JavaScript desativado, o conteúdo fica visível.

- [ ] **Step 6: Commit.** `git commit -m "feat: prerender landing at build time, empty shell for 404.html"`

---

### Task 6: Deploy pelo GitHub Actions e documentação

**Files:**
- Create: `.github/workflows/deploy.yml`
- Modify: `README.md`

**Interfaces:**
- Consumes: os scripts `build`, `test` e `verify:build` (Tasks 1 e 5).

- [ ] **Step 1: Escrever `deploy.yml`.**
  - Gatilhos: `push` em `main` e `workflow_dispatch`.
  - `permissions`: `contents: read`, `pages: write`, `id-token: write`.
  - `concurrency`: grupo `pages`.
  - Job `build`: `actions/checkout`, `actions/setup-node` com Node 24 e cache npm, `npm ci`, `npm test`, `npm run build`, `npm run verify:build`, `actions/configure-pages` e `actions/upload-pages-artifact` com `path: dist`.
  - Job `deploy`: `needs: build`, `environment: github-pages`, `actions/deploy-pages`.
  - Usar as versões major atuais de cada action. Conferir no marketplace ou no Context7 antes de fixar.

- [ ] **Step 2: Atualizar o `README.md`.** Incluir comandos (`npm run dev`, `npm test`, `npm run build`, `npm run preview`) e os três passos da virada do deploy, copiados do spec ("Fluxo de trabalho e virada do deploy").

- [ ] **Step 3: Verificar localmente o caminho do CI.** Rodar `npm ci && npm test && npm run build && npm run verify:build`. Expected: tudo passa a partir de um `node_modules` limpo.

- [ ] **Step 4: Commit.** `git commit -m "ci: build, test and deploy to GitHub Pages via Actions"`

---

### Task 7: Verificação final no navegador

Esta task não tem código novo. Ela confirma o que os testes de jsdom não alcançam.

- [ ] **Step 1:** Rodar `npm run build && npm run preview` e checar no navegador, em larguras de celular (375px) e desktop (1280px):
  - a landing é visualmente fiel à original, com as animações novas funcionando;
  - easter egg → transição com glitch → `/rpg` preto e vermelho;
  - `Voltar` → transição → landing, sem cor vermelha restante;
  - botão voltar e avançar do navegador;
  - `/rpg` aberta diretamente;
  - `/xyz` → `/`;
  - com `prefers-reduced-motion` emulado, as transições ficam mínimas;
  - console sem erros.
- [ ] **Step 2:** Registrar qualquer divergência como correção na task responsável, antes da revisão final.
