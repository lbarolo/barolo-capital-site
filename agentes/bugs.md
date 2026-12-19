# Caderno — Caçador de bugs

> Usado pelo subagente `bugs` (só leitura), chamado com `/bugs`. O subagente **não edita
> arquivos**: ele devolve o relatório e quem chamou atualiza este caderno.
> Quem corrige é o `/corrigir`, que pega a fila em "Achados em aberto".

## O que varrer (checklist)
1. **Testes e sintaxe:** `npm test`; `node -c` nos scripts; `data.js` carrega em Node
   (`global.window={}; require('./data.js')`).
2. **Invariantes do `data.js`** (os de `tests/data.test.js` + estes): holding ≥ supply,
   supply ≥ principal, 3 arrays da `wealthCurve` alinhados, `invested` nunca cai, `cgMirror` sem
   diferença negativa, `asOf` recente (> 10 dias = review atrasado).
3. **Mesma métrica, mesmo número em todas as páginas:** patrimônio, TWR/CAGR, TIR, HF, dívida
   (index × portfolio × relatorio × pools). Divergência = alguém tem cópia própria do cálculo.
4. **Valor hardcoded defasado:** fallback que não lê o `data.js` (ex.: um HF, dívida, stables ou qty
   escrito à mão numa página). Comparar com o `data.js`.
5. **IDs órfãos:** `getElementById('x')` / `set('x')` sem elemento `id="x"` no HTML (e o inverso,
   elemento que nenhum código preenche).
6. **Endpoints mortos ou geo-bloqueados** (ex.: `price.jup.ag` já morreu; Binance dá 451 no Actions).
7. **Código morto** (função definida e nunca chamada, `return` no topo) — só reportar, não é urgente.
8. **Actions:** último run de cada workflow (se `gh` não estiver instalado, olhar o `git log` pelos
   commits automáticos do dia — ausência de commit de `networth`/`onchain`/`briefing` = falhou).
9. **Comandos/cadernos desatualizados** em `.claude/commands/` e `agentes/` contra o código atual.

## Não re-sinalizar (falsos positivos ou decisões tomadas)
- Endereços de carteira no repo público (aceito pelo Lucas em 05/09/2026). Só é bug se estiver em
  **URL pública**.
- Divergência histórica de Health Factor (encerrada em 09/09/2026; fórmula no `data.js`).
- `depth=-1`/parênteses em template literal; funções homônimas em IIFEs separadas; `</script>` em string.
- CoinGecko 429 / CDN bloqueado / screenshot travando no ambiente local.
- `emprestimos.html` ser bundle (é assim; dados via Action).
- `ETH.invested` ≠ CoinGecko; USDT/USDS com custo zero no CoinGecko.

## Formato de cada achado
`[ALTA|MÉDIA|BAIXA] arquivo:linha — o que está errado · evidência (valor visto × esperado) · correção sugerida`

## Achados em aberto

- [ALTA] `scripts/fetch-cardano.js:52` — quando a fonte (Koios, fallback) não traz o nome da pool, o robô grava `poolName: poolId.slice(0,12)+'...'`, ou seja, **o começo do ID da pool de staking ("pool1…") vai para o `cardano.json` publicado**. Isso quebra `tests/cardano.test.js` ("só saldos — nenhum endereço") e o CI fica vermelho em todo push; também expõe um identificador on-chain no site. Evidência: `cardano.json` de 19/12/2026 08:03 UTC (`source: "Koios"`, `poolTicker: "—"`). Correção: nunca usar o `poolId` como nome — cair em `'—'` (ou num rótulo genérico) e regenerar o `cardano.json`. (achado pela Mesa diária em 19/12/2026)

- [ALTA] `scripts/fetch-briefing.js:222-250` — a AAVE só soma `borrow.USDC`; a dívida hoje é **GHO** (450). Evidência: `briefing.json → portfolio.aave` com `debt: 0` e `hf: null` em 24/11/2026 (o card "E daí, pra mim?" do pools.html mostra a AAVE sem dívida, e os juros/mês saem sem os ~US$ 1,50 do GHO). Correção: usar `D.debt.aave` (derivado, soma qualquer token) e somar todos os `borrow.*` no juro mensal, como o `lendingSnapshot` já faz. (achado pela Mesa diária em 25/11/2026)

### 🔸 BAIXA — CF do WETH na AAVE está em 84%, o site usa 83% (achado em 06/11/2026 pelo `/prints`)
A AAVE subiu o collateral factor do WETH de **83% para 84%** (visível no print de 31/10 e confirmado no de 06/11). A regra 13 de `agentes/prints.md` e o `lendingSnapshot` do `data.js` ainda usam **0,83**.

**Sem efeito hoje:** não há dívida na AAVE desde a quitação de 23/10, então o HF é `null` e a fórmula não roda. Passa a importar **no dia em que ele voltar a tomar emprestado lá** — aí o HF de fallback sairia ~1,2% mais baixo que o real.

⚠ Mexer no `lendingSnapshot` muda também o `defi.hf` já gravado em `networth-history.json` (66+ pontos com backfill), então não é troca de constante e pronto: ou só passa a valer daí para a frente, ou o histórico fica inconsistente. **Decidir antes de corrigir.**

_(varredura 22/10/2026, nova)_
- [MÉDIA] `CLAUDE.md` duplicado: a partir da ~linha 7765 (comando bash truncado) repete "Estrutura de arquivos", sessões e KB inteira (≈7,6k linhas de cópia, lidas a cada sessão). Truncar no fim do 1º bloco (KB-END) e restaurar "Rotinas combinadas" do trecho íntegro — decisão do Lucas (é o arquivo de instruções dele).
- [MÉDIA] `scripts/eth-sweep.js` lê carteiras/key do `CLAUDE.md` (que o `.gitignore` manda tirar do git): ler de `lib/barolo-chain.js` CONFIG ou aposentar o workflow.
- [MÉDIA] `portfolio_analytics.html` ~3592-3690 (`loadDenomHistory`): CoinGecko `market_chart` dá 401; fallback tem 54 meses (wealthCurve 57) e `pxAt` usa preço de hoje p/ meses faltantes. Usar `BENCHMARK_DATA.btcUsd/ethUsd`.
- [BAIXA] pools: blocos mortos (simulador IL, buildLicoes, buildPoolTable, heatmap, btnNotif) e `runAll` chamando `getLivePrice` sem ler o resultado; funções sem chamador (index `calculateInflationData`/`fmtMoney`, portfolio `buildAnnualChartWrapped`/`toDisplay`, pools `reloadFrame`/`toggleHeight`/`ttOpts`, ferramentas `toggleMobileNav`).
- [BAIXA] F&G (`portfolio_analytics.html` ~5266): no erro grava 13/"Medo Extremo" fixo e alimenta o λ₃ da Convexidade; manter último valor ou usar `briefing.json.fng`.
- [BAIXA] `portfolio_analytics.html` sem `<!DOCTYPE html>` (quirks mode; testar layout antes de adicionar) e `<link rel=canonical>` solto nos 3 dashboards.
- [BAIXA] fallbacks de preço divergentes (index `FB`/`FALLBACK`, portfolio `FALLBACK_PRICES`, ferramentas `liveETH/SOL`): usar último `networth-history.json.prices`.
- [BAIXA] `fetchPrices` do portfolio tenta CoinGecko antes da cascata e valida só `current_price` do 1º item.
- [BAIXA] card "Leitura da carteira" (pools) não mostra data do `briefing.json` nem esconde se velho.
- [BAIXA] `data.js`: `cgMirror.BTC` 0,00601623 > `holdings.BTC` 0,00601517 (negativo, conferir) e `contributions` fora de ordem (09/10 antes de 05/10).
- [A CONFIRMAR] `parseKaminoLoan` usa `obligations[0]`; `parseAaveV4` descarta `hf>1e15` (dívida zerada deixaria o fetch em null).
- Resolvidos em 22/10 (`31ad424`): `fetchSparklines` gravando erro como cache; `JSON.parse(localStorage)` sem proteção em ferramentas/pools.
_(varreduras de 15/09/2026: a 1ª no HEAD `af2c418`, a 2ª no HEAD `584a48a`, depois da Fase 3
`b4523fa`. A Fase 3 não introduziu regressão; os itens novos da 2ª varredura são valores fixos de
20/06 que já existiam)_
- [BAIXA] `ferramentas.html` (aba Fiscal, `fx-result-sub`) — o texto diz "sobre R$ 35.498 aportados"
  fixo, mas a porcentagem ao lado ja usa `APORTADO_BRL` = R$ 37.582,97 (atualizado em 09/09/2026).
  Rotulo e conta discordam. Correcao: montar o texto com `APORTADO_BRL`. (visto em 29/09/2026)
- [MÉDIA] `scripts/fetch-briefing.js:29,205` — "SOL liquida em" usa LT SOL 0,82 / USDS 0,80
  (Liq. LTV implícito 0,818), mas a Kamino informa 0,766 (`data.js → liqLtv`). Card do pools
  mostra US$ 25,43 (−75%); a conta com o `liqLtv` dá ≈ US$ 27,76 (−72%). Correção: usar o
  `liqLtv` do `data.js` (ou LT por ativo da API). Mesma constante `LT` do item de HF abaixo.
  (15/09/2026)
- [MÉDIA] `ferramentas.html` (~linha 2216, merge do Diário) — no conflito de `id` o
  localStorage sempre vence o `diario.js`. Consequência: **editar uma entrada que já existe no
  `diario.js` nunca chega ao navegador do Lucas**, e o próximo "📤 Sincronizar" exporta a versão
  antiga e desfaz a edição. Hoje a saída é criar entrada nova (foi o que se fez com a nota de
  revisão de agosto em 15/09). Correção sugerida: campo `updated` nas entradas e o merge ficar
  com a versão mais nova. (A Fase 3 já foi commitada em `b4523fa` — o arquivo está livre.) (15/09/2026)
- [BAIXA] `portfolio_analytics.html:5059` — card ADA nunca mostra valor em USD: lê
  `window._livePrices`, que ninguém grava. (14/09/2026)
- [BAIXA] `index.html:2128` (`buildInflationChart`) + `:1573`, e `relatorio.html:800` + `:486` —
  os gráficos leem a cor do tema na construção e a `toggleTheme()` dessas duas páginas não passa
  gancho de rebuild para `BaroloUI.toggleTheme`: ao ir para o claro, ticks do gráfico de inflação
  continuam `#e8dfc8` sobre fundo claro até recarregar. Não é regressão (antes também não refazia).
  Correção: `BaroloUI.toggleTheme(function(){ buildInflationChart(...) })` e o equivalente no
  relatório. (2ª varredura 15/09/2026)
- [BAIXA] `ferramentas.html:2210` — `STORAGE_ALERTS = 'bc-alerts-v2'` declarado e nunca usado:
  toggles e limites dos alertas não persistem entre recargas. Só é bug se a intenção for lembrar os
  alertas ligados. (2ª varredura 15/09/2026)
- [BAIXA] `relatorio.html` (`renderPoolTable`) — formatação dos valores da tabela de pools: fees
  sem casas fixas ("$31,7", "$0,8") e IL montado com `'−$'+p.il`, sem locale ("−$6.55" com ponto).
  Já existia; ficou mais visível com os valores agregados. Correção: `toLocaleString('pt-BR',
  {minimumFractionDigits:2, maximumFractionDigits:2})` nas três colunas. (15/09/2026)
- [BAIXA] `relatorio.html:445` — "Última Compra" fixa em "+0.999 SOL @ $78.78 (Abr/2026)"; há
  compra mais recente no Diário (SOL 0,374988 @ $76,01 em 05/08/2026). Correção: ler a última
  entrada `type:'trade'` do `diario.js` (carregar o arquivo na página) ou tirar a linha. (15/09/2026)
- [BAIXA] `portfolio_analytics.html:2629, 2654-2658` — Convexidade com fallbacks fixos (dívida
  754,65 + 815,97, stables 2.536,40, colateral AAVE 6.000) e `kaminoLTVlimit = 0.7722` sempre
  (data.js: 0,766). Correção: ler o `data.js`. (15/09/2026)
- [BAIXA · código morto] `portfolio_analytics.html:1909-2040` (`fetchAllOnChain` e cia, sem
  chamador) · `portfolio_analytics.html:4196-4210` e `pools.html:1822-1834` (`LP_REFS`/`REFS` +
  `setRef`, sem `.ref-btn`) · `pools.html:2601-2608` (escreve em `lp-weth-usd` inexistente) ·
  `index.html:1559` (`loginAccess` sem chamador; `#access-error` não existe) ·
  `index.html:2486-2581` (drill-down anual sem canvas, com array `MR` de retornos estimados à mão
  que contradiz a curva — armadilha se reativar). Linhas podem ter andado com a Fase 3. (15/09/2026)
- [BAIXA] `.github/workflows/{briefing,networth,onchain,sync-emprestimos}.yml` ainda em
  `checkout@v4`/`setup-node@v4`/Node 20 (os outros em v5/Node 22). Previsto na Fase 5. (15/09/2026)
- [A CONFIRMAR] `data.js → poolHistory`, "ETH/USDC 0.05%" Arbitrum (01/08/2023 → 26/03/2024):
  `days: 209`, mas as datas dão 238 dias (o `fcr` 3,8 bate com 209). Ou a abertura ou os dias estão
  errados — precisa do Diário. O teste só confere `result = fees − il`. (2ª varredura 15/09/2026)
- [A CONFIRMAR] LT real da SOL na Kamino — a API pública só dá `maxLtv` 0,74. Se o
  `emprestimos.html` usa 0,82/0,80, o card de lá também erra o preço de liquidação. Precisa do LT
  por ativo (`klend/loans`) ou print da Kamino. (15/09/2026)
- [A CONFIRMAR · risco menor] `bc-lang` preso em "en": depois da Fase 3 nenhuma página escreve mais
  `bc-lang` (os `toggleLang()` de portfolio/pools/ferramentas não têm `onclick`). Só um valor antigo
  já salvo no navegador prende o idioma; não surgem casos novos. Sugestão: fechar, ou o `bootLang`
  ignorar `en` enquanto não houver botão. (15/09/2026)
- [DECISÃO DO LUCAS] `index.html`, card "Portfolio Assets" — o "+%" é uma 4ª definição de ROI
  (holdings sem stables ÷ custo de aquisição): ≈ +4,9% hoje, contra ≈ +16% do ROI de destaque do
  dashboard (patrimônio líquido ÷ aporte). Alinhar a conta ou só o rótulo "sobre o capital
  investido"? (15/09/2026)
- [DECISÃO DO LUCAS] `relatorio.html`, Resumo Executivo — "Total Investido" tem o subtítulo
  "capital aportado", mas mostra o **custo de aquisição** ($10.608); o aporte líquido é $8.162. E o
  "P&L Total" do PDF é bruto, sem descontar a dívida (+$437, +4,1%), enquanto o dashboard mostra
  ROI sobre aporte (≈ +16%) e sobre custo com dívida descontada (≈ −10%). Trocar o subtítulo para
  "custo de aquisição" e/ou alinhar a conta ao dashboard? (15/09/2026)
- [DECISÃO DO LUCAS] `scripts/fetch-briefing.js` usa LT 0,825/0,775 no HF; o `data.js` usa CF
  0,83/0,78. Números diferentes no card de pools (HF 7,92 × 7,96 em 15/09). (14/09/2026)

## Resolvidos

- ✅ **RESOLVIDO em 04/12/2026** (`/corrigir`) — era mais fundo do que o achado dizia: alem das quatro quantidades e do HF, a **divida da AAVE aparecia como `0,00 USDC`** (os DOIS caminhos — `updateCollateralCards` e o fetch ao vivo — liam so `borrow.USDC`, e a divida esta em GHO desde 12/11) e o **preco de auto-repay da Kamino estava fixo no baseline de junho**: `const kSol = 23.36, kUsds = 302.25, kBorrow = 815.97` dentro de `updateLiqPrices`, mostrando **$29,97** contra os **$25,51** reais. Esses dois NAO dependiam da API estar fora — apareciam errados na maquina dele todo dia. Agora tudo sai do `data.js` embutido: quantidades, HF, token da divida (varre `borrow` e pega o que tem saldo), LTV da Kamino pela divida real e escala da barra pelo `liqLtv`. Conferido contra o print do mesmo dia: LTV 33,2% (app 33,27%) e auto-repay **$25,51 exato**. Os writes mortos foram apagados. (corrigido em `13b3276`)
- ✅ 25/10/2026 — `Canvas is already in use` das sparklines (portfolio). **Não era falta de `destroy()`**: `renderTable` já destruía antes de recriar. A causa era o **adiamento por `requestAnimationFrame`** — quando o preço chegava, `renderUI` rodava de novo e ficavam DOIS rAF na fila: o primeiro desenhava nos canvases já remontados pelo segundo, e o segundo batia no canvas ocupado. Fix: guardar o id do rAF e `cancelAnimationFrame` no pendente, mais duas redes de segurança dentro do callback. Reproduzido e verificado com fila de rAF manual (HEAD: 1 erro · corrigido: 0 erros, 1 rAF cancelado, as 13 sparklines seguem desenhando) — `(hash no commit)`.
- 22/10/2026 · `31ad424` — index `fetchSparklines` só grava cache com sparkline válida; ferramentas/pools leem localStorage sem derrubar o script; bloco morto `fetchAllOnChain` do portfolio removido (também no caderno de segurança).
_(o `/corrigir` move os itens para cá, com data e hash do commit)_
- 29/09/2026 · `7f7ce5b` — [ALTA] preco ao vivo das 5 paginas caindo nos FALLBACK_PRICES por causa do
  403 do CoinGecko (patrimonio $7.572 contra $10.437). `lib/barolo-prices.js` passou a usar a mesma
  cascata dos crons (Coinbase /products/stats em lote → CoinPaprika na cauda → CoinGecko) e ganhou
  `usdBrl()` (AwesomeAPI → CoinGecko → ultimo salvo) para a regua BRL e a aba Fiscal, que estavam no
  cambio 4,95 do data.js contra 5,21 real. Conferido no preview com cache limpo: $10.534 no dashboard,
  $10.536 na Meta do pools, cambio R$ 5,21, 0 NaN.
- 29/09/2026 · `4ef9439` — [ALTA] CoinGecko 403 derrubando `networth.yml` e `briefing.yml`.
  Preco agora e cascata em `scripts/lib/spot-prices.js` (Coinbase → CoinPaprika → Yahoo → CoinGecko
  → ultimo preco conhecido → paridade da stable), com o NOME conferido em toda fonte fora da
  Coinbase. `point.prices` passou a guardar os 13 tickers (e a fonte do fallback do dia seguinte);
  workflows em v5/Node 22. 9 testes novos. **O bloqueio no navegador ficou aberto** — item ALTA acima.
- 18/09/2026 · `bb47221` — [ALTA] `onchain.yml` falhando desde 16/09. Causa 1: `RB_TOKEN` **expirou**
  (log: `"reason":"token_expired"`; a API da researchbitcoin dá **90 dias** de validade por token, e
  o anterior era de 17/06). Lucas gerou outro e trocou o secret em 17/09. Causa 2, que apareceu no
  Re-run: o passo de commit fazia `git push` sem `pull --rebase` e o Re-run parte do commit antigo →
  push recusado. Corrigido no workflow (+ checkout/setup-node v5, Node 22) e a falha do script agora
  vira anotação `::error::` (motivo aparece no e-mail, sem logar). **Próxima expiração ≈ 16/12/2026** —
  renovação automática em `rb-token.yml` (precisa do secret `RB_RENEW_PAT`; login no site segue manual a cada 180 dias).
- 16/09/2026 · `fdc603c` — [MÉDIA] ferramentas, aba Pools APY (The Graph desligado): **removida** a
  pedido do Lucas (não usava mais). O APR geral das DEX segue no explorador do `pools.html`.
- 16/09/2026 · `f863c6f` — [MÉDIA] ferramentas, simulador de Cenários: preço base de junho, BTC
  ignorado, alts fixos e stables incompletas ("sem mudança" = US$ 5.811 e −38,9%). Agora parte do
  preço atual e do patrimônio do `data.js`: "sem mudança" = US$ 9.273 e 0%; BTC +50% e o preset Bear
  conferidos à mão (HF/LTV iguais ao `lendingSnapshot`); pool fechada mostra "SEM POOL ABERTA".
- 16/09/2026 · `429a5ba` — [MÉDIA] ferramentas: HF da calculadora de liquidação e do simulador de
  cenários usava limiar único de 86% (8,34 × 7,92 oficial). Agora Σ(colateral × CF)/dívida com CF
  WETH 83% / USDT 78%, iguais ao `lendingSnapshot`. Verificado: 7,59 = 7,592 do snapshot; com dívida
  de US$ 5.000 HF 1,16 e liquidação em US$ 1.981, iguais à conta à mão. Card de distância mostra
  "Protegido" quando o USDT cobre a dívida (antes: 112,9%).
- 16/09/2026 · `d2d83ab` — [MÉDIA] portfolio, executive bar: "Yield DeFi/Mês" e "Kamino LTV" liam
  `WEEKLY_UPDATE.defi` de 20/06 e ignoravam o WETH. Agora posições e APYs de fallback vêm do
  `data.js` e o yield do WETH entra. Verificado: +US$ 7 → **+US$ 17/mês** e 29,5% → **27,8%**, iguais
  à conta independente com os mesmos preços e APYs ao vivo.
- 16/09/2026 · `3f2b996` — [MÉDIA] ferramentas, calculadora de liquidação: inputs abriam com as
  posições de 20/06. Agora abrem com o `data.js` (via `BASE`), editáveis. ⚠️ O HF da calculadora
  (8,34) segue a fórmula antiga com o "Limiar liquidação" 86% digitável — diferente do HF oficial
  (7,92). Não mexido: é o modelo da ferramenta, não valor fixo.
- 16/09/2026 · `3f2b996` — [MÉDIA] ferramentas, `checkAlerts()`: HF/LTV de junho com fator 0,86 e
  alerta de range de pool fechada. Agora usa `lendingSnapshot` (HF 7,92 / LTV 27,8%, iguais ao
  dashboard) e o alerta de range só avalia com pool aberta no `data.js`, com o range dela.
- 16/09/2026 · `0121e9e` — [BAIXA] pools: ticker chamava a Etherscan V1 com `YourApiKeyToken` a
  cada 60 s sem usar o resultado. Removido na Fase 4 (preço via `lib/barolo-prices.js`).
- 16/09/2026 · `0121e9e` — [BAIXA] `Design.md` dizia que o pools tem 2 `<nav>`. Corrigido.
- 15/09/2026 · `7b1902d` — [ALTA] landing, card "Portfolio Assets": `prices()` lia o nível de
  cima de `bc-index-prices-cache` (gravado como `{ts, data}`) e caía sempre nos preços `FB` —
  P&L +53,8%. Agora lê `data`. Verificado: +7,5% com preços semeados (= conta em Node) e +4,9%
  com os preços ao vivo (= conta com o cache). Sobrou só a decisão sobre a definição/rótulo desse
  "+%" (ver "Achados em aberto").
- 15/09/2026 · `e49aadc` + `9fe0b8f` — [ALTA] relatório PDF: bloco de lending, KPI de dívida,
  "Período" e "Capital em Caixa" eram textos fixos de 20/06 (HF 5.32, dívida $1.569, SOL 23,36,
  LTV 41,2%, "Abril 2026"). Agora leem o `data.js`; HF e LTV recalculados com preço ao vivo pela
  `lendingSnapshot` (sem preço ao vivo: valor do `data.js`). ⚠️ O `e49aadc` saiu com dois blocos
  deslocados (quebrava a `renderKPIs()`); corrigido no `9fe0b8f` minutos depois. Verificado:
  HF 8,07 = fórmula (8,067), LTV 27,0% = 27,04%, caminho sem preço = 8,21 / 26,7%.
- 15/09/2026 · `4b700a8` — [ALTA] relatório PDF: `STABLES_COST` era 882,64 (custo do CoinGecko,
  zerado no reset de março) e somava ≈ US$ 1.624 de ganho fantasma. Agora = Σ `stables[].invested`
  do `data.js` (2.479,19). Antes → depois: Total Investido $9.011 → $10.608 (= custo de aquisição
  do dashboard), P&L +$2.033 (+22,6%) → +$437 (+4,1%), linha STABLES +$1.624 (+184%) → +$27
  (+1,1%, = yield de lending). Conferido também na cópia exata do commit.
- 15/09/2026 · `aab2279` — [ALTA] pools, tabela "Colateral em Empréstimos" + nota abaixo dela:
  quantidades e dívidas do print de 13/03 (total $8.637,95). Agora vêm de `data.js → defi.*`
  (total $10.357,95 = conta com os mesmos preços). O `catch` usa o último preço salvo em vez de
  ETH 2.074 / SOL 86 fixos; sem preço de ETH/SOL o total mostra "—". Linha ETH/WETH da tabela de
  fees não chama mais de "ativa (uncollected)" a pool fechada em 14/07. Conferido na cópia exata
  do commit.
- 15/09/2026 · `a80a193` — [MÉDIA] pools, Meta de Alocação: `QTYS` próprio de junho (sem SCR e sem
  LP), fallbacks de dívida 754,65/815,97 e patrimônio 7.900, e US$ 1 por token sem preço. Agora o
  `pools.html` carrega `lib/barolo-core.js` e a Meta usa `BaroloCore.netWorth` (a mesma conta do
  dashboard e do snapshot diário) com a dívida ao vivo; sem preço de BTC/ETH/SOL mostra "—".
  Verificado: $9.507 (meta $475) = conta com os mesmos preços; caminho sem preço = "—"; cópia do
  commit conferida.
- 15/09/2026 · `f84856b` — [MÉDIA] pools: `fetchAaveData`/`fetchKaminoData` removidas (285
  linhas). Preenchiam 36 ids inexistentes (conferido no HTML e no DOM) e faziam rede à toa.
  Resultado: 6 chamadas a menos por carregamento (eth.drpc 2→0, Kamino 4→2, CoinGecko 6→4);
  dívida/HF ao vivo seguem pela `barolo-chain`; Meta, colateral, 10 gráficos e console iguais.
  Cópia do commit conferida.
- 15/09/2026 · `b97e713` — [MÉDIA] resumo de pools do relatório divergia do pools (17 linhas à
  mão, "27 pools", fees $2.369,02 / resultado −$880,53). O histórico virou fonte única em
  `data.js → poolHistory` (movido verbatim, JSON idêntico); o pools lê de lá (10 gráficos e P&L
  YTD idênticos ao antes) e o relatório agrupa por par+rede (20 linhas, fees $2.466,02 / IL
  −$3.259,55 / resultado −$793,53, "32 pools · 2023–2026"). Teste novo em `tests/data.test.js`.
- 15/09/2026 — `.claude/commands/fecharmes.md` desatualizado (mandava adicionar a curva em
  `portfolio_analytics.html` e preencher `monthlyReturns`, que hoje são automáticos). Reescrito:
  curva pela Action `close-month.yml`, checagem de `contributions`, `RENDA_2026`,
  `jurosAcumulados`, yield no CoinGecko acumulando, Diário com patrimônio líquido.

## Estado atual
- Última varredura completa: **15/09/2026 (2ª do dia)**, HEAD `584a48a`, depois da Fase 3. 110/110
  testes verdes, invariantes do `data.js` OK (`asOf` 11/09, 4 dias), Fase 3 sem regressão. Nenhum
  ALTA. Os 3 MÉDIA novos são o mesmo padrão de sempre: valor fixo de 20/06 que não lê o `data.js`
  (executive bar do dashboard, calculadora de liquidação e alertas do ferramentas — este último
  dispara alerta de range de uma pool fechada). Actions de 15/09 commitaram; `tests.yml` pós-`b4523fa`
  não conferido (sem `gh`).

## Histórico (mais recente no topo)
- 15/09/2026 — 2ª varredura (pós-Fase 3): 0 ALTA, 3 MÉDIA, 2 BAIXA e 1 a confirmar novos; 4 itens da fila atualizados.
- 15/09/2026 — 1ª varredura completa do agente: 3 ALTA, 6 MÉDIA, 5 BAIXA (+ código morto), 2 a confirmar.
- 15/09/2026 — caderno criado; fila semeada com os achados abertos das sessões de 14/09 e 15/09.
