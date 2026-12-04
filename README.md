# OtavioSerafim.github.io

Site pessoal de Otávio Serafim (<https://otavioserafim.com.br>). Feito com Vite, React e TypeScript. A landing é pré-renderizada no build.

## Comandos

```bash
npm install        # instala as dependências
npm run dev        # servidor de desenvolvimento
npm test           # testes (Vitest)
npm run build      # checagem de tipos, build e pré-renderização em dist/
npm run preview    # serve o dist/ localmente
npm run verify:build  # confere o conteúdo de dist/ (usado no CI)
```

## Deploy

O deploy é feito pelo GitHub Actions (`.github/workflows/deploy.yml`). Em cada push para `main` (ou manualmente, com `workflow_dispatch`), o workflow roda os testes, faz o build, confere o `dist/` e publica no GitHub Pages. O domínio próprio vem de `public/CNAME`.

### Virada do deploy

Depois do merge, a raiz da `main` passa a ter o template do Vite, que não funciona sem build. Se o GitHub Pages ainda servir a branch diretamente, o site fica em branco. Por isso, a ordem é:

1. Em *Settings → Pages*, trocar *Source* para "GitHub Actions".
2. Fazer o merge na `main`. O workflow faz o build e publica. Se o workflow não executar sozinho, executar manualmente com `workflow_dispatch`.
3. Conferir em *Settings → Pages* que o domínio próprio `otavioserafim.com.br` continua configurado, e que o site abre em `/` e em `/rpg`.

Entre o passo 1 e o passo 2, o site pode ficar fora do ar por alguns minutos.
