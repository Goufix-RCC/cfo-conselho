# cfo-conselho

SPA React para fiscalizar membros do CFO e gerar requerimento de expulsao a partir da listagem de gratificacoes, da planilha de membros e da API publica do Habbo.

## Listagem de membros

O app usa a mesma [planilha pública da listagem do CFO](https://docs.google.com/spreadsheets/d/1GVl_6Lwn7IFEzGO61RMkJh47VzP0zZ4l9IfwNeZkgYI/edit), aba `Membros`, intervalo `A2:J`. A consulta lê cargo, nick e datas de licença/reserva pelo endpoint `/gviz/tq`. Se a planilha estiver indisponível ou voltar vazia, a fiscalização é interrompida.

A licença vigente protege o membro da regra de ausência, incluindo o dia de início e o de fim. Períodos já encerrados não geram motivo de expulsão.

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
