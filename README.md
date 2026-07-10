# cfo-conselho

SPA React para fiscalizar membros do CFO e gerar requerimento de expulsao a partir da listagem de gratificacoes, listagem de membros do forum e API publica do Habbo.

## Scripts

```bash
npm install
npm run dev
npm run build
```

## Shell do forum

O HTML publicado no forum deve ser minimo. O comportamento da aplicacao fica no bundle gerado pelo build.

```html
<header id="cfo-conselho-header"></header>
<main id="cfo-conselho-root"></main>
<footer id="cfo-conselho-footer"></footer>
<link rel="stylesheet" href="https://.../assets/styles.css" />
<script type="module" src="https://.../assets/app.js"></script>
```

## Fluxo

1. Cole a listagem de gratificacoes.
2. Clique em `Fiscalizar`.
3. Revise a lista consolidada de candidatos a expulsao.
4. Remova manualmente casos especiais que nao devem entrar no requerimento.
5. Gere e copie o BBCode final.
