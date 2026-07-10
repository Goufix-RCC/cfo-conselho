# Plano de execucao - cfo-conselho

## Objetivo

Criar uma aplicacao nova chamada `cfo-conselho`, usando React e mantendo a identidade visual do `cfo-system`, para fiscalizar a listagem de membros do CFO contra a listagem de gratificacoes colada manualmente pelo Conselheiro.

## Stack e estrutura

- Aplicacao SPA em React com Vite.
- Build estatico gerando assets JS/CSS para hospedar fora do forum.
- Sem roteamento na v1, porque o fluxo cabe em uma tela/aplicacao unica.
- Sem biblioteca de UI na v1; preservar o controle visual e reaproveitar a identidade do `cfo-system` em CSS proprio.
- Estado local com hooks/useReducer quando necessario; evitar estado global pesado enquanto nao houver necessidade concreta.
- Deploy compativel com Cloudflare Pages/CDN.
- Identidade visual reaproveitada do `cfo-system`: header CFO, card principal, paineis, tema claro/escuro, avatar Habbo e perfil via sessao do forum.
- HTML instalado no forum deve ser o mais enxuto possivel: header, footer, links de CSS/JS e um unico container raiz que sera preenchido pelo JavaScript.
- Toda estrutura interna, textos, formularios, botoes, regras de exibicao e comportamento devem ficar no bundle React hospedado fora do forum, para permitir alteracoes sem editar o HTML da pagina no forum e sem depender de ADM.

## Estrutura React proposta

```txt
cfo-conselho/
  package.json
  index.html
  src/
    main.jsx
    App.jsx
    styles.css
    constants/
      ranks.js
    parsers/
      gratifications.js
      cfoMembers.js
    services/
      forum.js
      habbo.js
    rules/
      expulsionRules.js
    utils/
      dates.js
      text.js
    components/
      AppShell.jsx
      GratificationInput.jsx
      ProcessingStatus.jsx
      ResultsPanels.jsx
      FinalExpulsionList.jsx
      GeneratedRequest.jsx
```

Regras de organizacao:

- Parsers devem ser funcoes puras e testaveis manualmente com amostras reais.
- Regras de expulsao devem ficar fora dos componentes.
- Chamadas externas ao forum e Habbo devem ficar em `services/`.
- Componentes devem focar em renderizacao e interacao.
- Evitar dependencias enquanto o React/Vite resolverem o fluxo.

## Shell HTML do forum

O HTML colado/publicado no forum deve funcionar como shell estavel da aplicacao.

Estrutura esperada:

```html
<header id="cfo-conselho-header"></header>
<main id="cfo-conselho-root"></main>
<footer id="cfo-conselho-footer"></footer>
<link rel="stylesheet" href="https://.../styles.min.css" />
<script type="module" src="https://.../assets/app.js"></script>
```

Regras:

- O forum nao deve conter HTML de tela, formularios, cards ou templates da aplicacao.
- O bundle React deve renderizar a aplicacao inteira dentro de `#cfo-conselho-root`.
- Header e footer tambem podem ser preenchidos pelo JS, mantendo no HTML apenas os containers.
- Mudancas futuras de fluxo, textos, layout interno, regras e campos devem exigir apenas novo deploy do bundle JS/CSS.
- O HTML do forum so deve mudar se houver troca de URLs dos assets ou mudanca estrutural inevitavel.
- Preferir IDs e nomes com prefixo `cfo-conselho-` para evitar conflito com CSS/JS do forum.

## Fluxo da v1

1. Conselheiro abre a aplicacao logado no forum.
2. A aplicacao tenta identificar o usuario atual pela mesma estrategia do `cfo-system`.
3. Conselheiro cola a listagem de gratificacoes em texto puro.
4. Conselheiro clica em `Fiscalizar`.
5. A aplicacao busca a listagem de membros do CFO no forum via sessao do usuario.
6. A aplicacao interpreta a listagem de membros CFO como fonte de verdade dos membros ativos/licenciados.
7. A aplicacao interpreta a listagem de gratificacoes como fonte de verdade dos policiais que ainda fazem parte da policia/RCC.
8. A aplicacao consulta a API publica do Habbo para ultimo login e grupos.
9. A aplicacao mostra os candidatos a expulsao para conferencia manual.
10. O Conselheiro pode remover manualmente candidatos da lista final quando houver caso especial.
11. A aplicacao gera o requerimento final de expulsao em tela, consolidando todos os membros mantidos na lista final. Envio automatico fica para fase posterior.

## Entradas

### Listagem de gratificacoes

Entrada manual via textarea, em texto puro:

```txt
Listagem de Gratificacoes - Atualizado em 10/07/2026, 08:31:47

1. :Guest | Tenente | Medalhas Efetivas: 25 | Medalhas Temporarias: 0 | Salario: 7c
2. Letyz | Coordenador-Geral | Medalhas Efetivas: 25 | Medalhas Temporarias: 0 | Salario: 9c
```

Campos extraidos:

- nick
- cargo/patente
- medalhas efetivas
- medalhas temporarias
- salario

### Listagem de membros CFO

Buscar no forum:

```txt
post?p=1057429&mode=quote
```

Do HTML retornado, extrair o conteudo do `textarea#text_editor_textarea`.

O conteudo e BBCode e deve ser interpretado para extrair:

- nick
- cargo/função CFO
- secao do cargo CFO
- se esta em licenca/reserva
- periodo da licenca/reserva quando disponivel

## Parser do BBCode da listagem CFO

O parser da listagem CFO e uma parte central da aplicacao. Ele deve receber o BBCode extraido do `textarea#text_editor_textarea` e retornar uma lista normalizada de membros CFO.

### Saida esperada

Cada membro deve ser representado como objeto normalizado:

```js
{
  nick: 'Crowfly,',
  nickKey: 'crowfly,',
  cfoRole: 'FISCALIZADOR',
  cfoTag: 'Fisc.CFO',
  section: 'FISCALIZADOR',
  admissionDate: '19 Jan 2026',
  lastPromotionDate: '23 Mar 2026',
  license: {
    active: true,
    expired: false,
    startDate: '16 Jun 2026',
    endDate: '16 Jul 2026',
  },
  rawLine: '02 • [color=#457A11][b]Crowfly,[/b][/color] - 19 Jan 2026 - 23 Mar 2026 [color=#C9AC03][b][L][/b][/color]',
}
```

### Estrategia de parsing

1. Localizar secoes/cargos CFO pelos titulos em BBCode, por exemplo:

- `LÍDER [L.CFO]`
- `VICE-LÍDER [VL.CFO]`
- `CONSELHEIROS [Cons.CFO]`
- `ESTAGIÁRIOS [Est.CFO]`
- `FISCALIZADOR [Fisc.CFO]`
- `AVALIADOR [Av.CFO]`
- `PROFESSOR [P.CFO]`

2. Para cada secao, capturar os membros ate o inicio da proxima secao.

3. Extrair nicks principalmente pelo padrao:

```txt
[color=#457A11][b]{nick}[/b][/color]
```

4. Preservar pontuacao e caracteres especiais do nick. A normalizacao `nickKey` deve apenas aplicar `trim().toLowerCase()` para comparacao, sem remover virgula, pontos, dois-pontos, hifen, underline ou simbolos.

5. Extrair datas que aparecem apos o nick separadas por ` - `. Alguns cargos possuem duas datas, outros apenas uma; o parser deve aceitar ambos os formatos.

6. Detectar marcador de licenca no item principal quando existir:

```txt
[color=#C9AC03][b][L][/b][/color]
```

7. Parsear tambem o bloco `LICENÇAS/RESERVAS`, porque ele contem o periodo completo da licenca/reserva:

```txt
• [b]Crowfly,[/b] - 19 Jan 2026 - 23 Mar 2026 [b][16 Jun 2026 até 16 Jul 2026][/b]
```

8. Relacionar a licenca/reserva ao membro pelo `nickKey`.

9. Converter o periodo da licenca/reserva em status:

- `active: true` quando a data atual estiver dentro do periodo.
- `expired: true` quando a data final for anterior ao momento atual.
- `active: false` e `expired: false` quando nao houver licenca/reserva registrada.

10. Membros com `[L]` no item principal, mas sem periodo encontrado no bloco de licencas/reservas, devem ser marcados como pendencia de parsing para conferencia manual.

### Casos que o parser precisa suportar

- Nicks com virgula, ponto, dois-pontos, arroba, exclamação, underline e hifen.
- Secoes com membros em linhas simples numeradas.
- Secoes com membros dentro de cards/tabelas em colunas, como `CONSELHEIROS`.
- Membros com uma data ou duas datas apos o nick.
- Membros com `[L]` e periodo detalhado no spoiler de licencas/reservas.
- Secoes cujo contador esteja inconsistente com a quantidade real de membros; o parser nao deve confiar no contador.

### Validacao manual do parser

Antes de integrar com as regras de expulsao, criar uma visualizacao/console de diagnostico mostrando:

- total de membros parseados
- membros por secao
- membros com licenca vigente
- membros com licenca vencida
- membros com marcador `[L]` sem periodo encontrado
- possiveis linhas ignoradas

## Regras de oficialato

Considerar oficial quem estiver em um destes cargos/patentes na listagem de gratificacoes.

Nao existem cargos adicionais fora desta lista para considerar como Oficialato.

### CM oficiais

- Tenente
- Capitao
- Coronel
- General
- Marechal
- Comandante
- Comandante-Geral

### CE oficiais

- Supervisor
- Supervisor-Geral
- Inspetor
- Inspetor-Geral
- Coordenador
- Coordenador-Geral
- Superintendente
- Superintendente-Geral
- VIP
- Vice-Presidente
- Presidente
- Acionista Majoritario
- Chanceler

## API Habbo

### Perfil por nick

```txt
GET https://habbo.com.br/api/public/users?name={nick}
```

Usar principalmente:

- `uniqueId`
- `name`
- `online`
- `lastAccessTime`
- `profileVisible`

### Grupos por usuario

```txt
GET https://habbo.com.br/api/public/users/{uniqueId}/groups
```

Verificar se o usuario esta no grupo `[RCC] Academia Policial` pelo ID:

```txt
g-hhbr-5b9738f16b57c3843a8ddddc3d9d959f
```

## Rate limit e retry

A API do Habbo tem rate limit, entao o processamento deve ser tolerante a demora.

Regras:

- Processar usuarios com concorrencia baixa.
- Exibir progresso por usuario.
- Se a resposta for `429`, ler headers de rate limit quando existirem.
- Se houver `Retry-After`, aguardar esse tempo antes de tentar de novo.
- Se nao houver header claro, usar backoff incremental.
- Retry deve ser por usuario, sem reiniciar a fiscalizacao inteira.
- Se outro erro ocorrer, marcar aquele usuario como `pendente`.
- Cada usuario pendente deve ter acao de `Tentar novamente`.
- Erros pendentes nao bloqueiam a geracao do requerimento, mas devem aparecer destacados.

## Regras de fiscalizacao

A regra principal compara a listagem de membros do CFO contra a listagem de gratificacoes.

Todas as regras abaixo produzem candidatos a expulsao. Se um membro cair em uma ou mais regras, ele deve aparecer no requerimento final de expulsao, com os motivos correspondentes.

### 1. Membro CFO fora da listagem de gratificacoes

Retornar policiais que aparecem na listagem de membros do CFO, mas nao aparecem na listagem de gratificacoes.

Interpretacao: a listagem de gratificacoes e a fonte para saber quem ainda esta na policia/RCC. Se o membro CFO nao esta nela, ele entra como candidato a expulsao por nao constar na listagem de gratificacoes.

### 2. Membro CFO 5d off+ sem licenca vigente

Retornar membros CFO que:

- aparecem na listagem de membros CFO
- nao estao em licenca/reserva vigente na listagem CFO
- possuem `lastAccessTime` com diferenca maior ou igual a 120 horas

Comparacao por diferenca real de horas a partir do horario atual.

Membros com licenca/reserva vigente nao entram nesta regra, mesmo que estejam 5d off+.

### 3. Membro CFO com licenca vencida

Retornar membros CFO que possuem licenca/reserva registrada na listagem CFO, mas cujo periodo ja venceu.

Esta e uma regra propria de fiscalizacao para expulsao, independente da regra de `5d off+`.

### 4. Membro CFO que nao faz parte do Oficialato

Retornar membros CFO que aparecem na listagem de gratificacoes, mas cujo cargo/patente da gratificacao nao esta na lista de oficiais CM/CE.

### 5. Grupo Academia Policial

Para cada pessoa retornada nos itens anteriores, indicar se ela esta presente no grupo `[RCC] Academia Policial` usando a API de grupos do Habbo.

## Escopo da listagem CFO

Todos os cargos e secoes da listagem de membros CFO entram na fiscalizacao.

## Resultados em tela

Exibir paineis separados:

- Fora da listagem de gratificacoes
- 5d off+ sem licenca
- Licenca vencida
- Fora do Oficialato
- Pendencias de API

Exibir tambem uma lista consolidada de candidatos ao requerimento final de expulsao.

Cada item deve mostrar:

- nick
- origem do problema
- cargo/patente quando houver
- cargo CFO quando houver
- ultimo login quando houver
- status de licenca/reserva
- status de licenca vencida quando aplicavel
- status no grupo Academia Policial
- status da API Habbo
- botao de retry quando pendente
- botao para remover manualmente da lista final de expulsao

## Conferencia manual

Depois da fiscalizacao automatica, o Conselheiro deve conseguir preencher campos de conferencia antes de gerar o requerimento.

A lista final de expulsao deve ser editavel. O Conselheiro pode remover manualmente qualquer candidato quando houver caso especial em que a expulsao nao deve ser realizada naquele momento.

Remover alguem da lista final nao apaga o resultado da fiscalizacao; apenas exclui aquele membro do requerimento gerado.

Campos por item:

- observacao manual
- link ou descricao do print
- checkbox de confirmado
- acao de remover da lista final

## Requerimento final

Na v1, apenas gerar o BBCode em tela.

O requerimento final e um requerimento de expulsao. Ele deve incluir todos os membros confirmados que cairam em qualquer regra de fiscalizacao e que nao foram removidos manualmente da lista final, agrupando ou listando os motivos de expulsao de cada membro.

O BBCode deve gerar um unico post. O header `FISCALIZAÇÃO DE LISTAGEM` aparece apenas uma vez no topo.

Abaixo do header, gerar 1 bloco de item por motivo. Quando mais de um membro cair no mesmo motivo, os nicks devem ser separados por `/` no campo `Nickname`.

Template base:

```bbcode
[table   class="rank cfo" style="transition: none 0ms ease 0s; margin: 0 auto; color: #fff; font-weight: 600; width: max-content; box-shadow: #00000033 0px 8px 16px, #00000026 0px 4px 8px, #00000026 0px 2px 4px inset; text-align: center; line-height: 16px; border-collapse: collapse; border-spacing: 0; font-family: Poppins, sans-serif; overflow: hidden; backdrop-filter: blur(8px); RCC - SÓ A VERDADEIRA: linear-gradient(135deg, #5e9275e5 19.5%, #1c4387e5 99%); border: none !important; padding: 0 !important; border-radius: 10px !important;"][tr style="transition: none; margin: 0 !important; padding: 0 !important; border: none !important; box-shadow: none !important;"][td style="transition: none 0ms ease 0s; box-sizing: border-box; margin: 0 !important; padding: 3px 45px; border-radius: 10px; RCC - SÓ A VERDADEIRA: linear-gradient(135deg, #5e9275e5 19.5%, #1c4387e5 99%); box-shadow: #00000033 0px 4px 8px, inset 0px 2px 4px #ffffff33; border: none !important;"]
[size=16][center][b]FISCALIZAÇÃO DE LISTAGEM[/b][/center][/size]
[/td][/tr][/table]

[left][font=Poppins][size=13][b][color=#5E9175]Desligamento:[/color][/b] Honroso
[b][color=#5E9175]Nickname:[/color][/b] {nicks separados por /}
[b][color=#5E9175]Motivo:[/color][/b] {motivo}
[b][color=#5E9175]Permissão:[/color][/b] -x-
[/size][/font][/left]
```

Estrutura final esperada:

- 1 header no topo do post.
- N blocos `[left]...[/left]`, um para cada motivo com pelo menos um membro mantido na lista final.
- Nao repetir o header para cada motivo.

Motivos previstos na v1:

- `Desligamento da RCC`: membros CFO fora da listagem de gratificacoes.
- `5 dias ou mais ausente sem licença`: membros CFO 5d off+ sem licenca/reserva vigente.
- `Licença vencida`: membros CFO com licenca/reserva vencida.
- `Não faz parte do Oficialato`: membros CFO cujo cargo/patente na gratificacao nao esta na lista de oficiais.

Nao postar automaticamente ainda.

O envio automatico fica para etapa posterior, porque depende de entender tokens, CSRF, payload e restricoes do forum.

## Ordem de implementacao

1. Criar projeto React com Vite em `cfo-conselho`.
2. Migrar a identidade visual do `cfo-system/frontend` para CSS proprio do novo app.
3. Criar shell React com header, footer, tema claro/escuro e container principal.
4. Implementar parser da listagem de gratificacoes.
5. Implementar parser do BBCode da listagem de membros CFO.
6. Implementar fetch do `mode=quote` usando sessao do usuario.
7. Implementar fila da API Habbo com rate limit, retry 429 e retry manual por usuario.
8. Implementar as regras de fiscalizacao.
9. Implementar paineis de resultado e conferencia manual.
10. Implementar lista final editavel de candidatos a expulsao.
11. Implementar gerador de BBCode em tela.
12. Testar com amostras reais e ajustar casos de nicks com pontuacao.
13. Preparar build/deploy Cloudflare Pages/CDN.

## Duvidas em aberto

Nenhuma duvida bloqueante registrada no momento.
