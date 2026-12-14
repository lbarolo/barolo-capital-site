# Caderno — Corrigir o site

> Lido pelo comando `/corrigir`. **Atualizar "Estado atual" e "Histórico" no fim de toda execução.**
> Fila de trabalho: "Achados em aberto" de `agentes/bugs.md` e `agentes/seguranca.md`.

## Mapa rápido
| Coisa | Onde |
|---|---|
| Posições e dados | `data.js` (fonte única) — mudança de DADO é papel do `/prints`. Inclui o histórico de pools (`poolHistory`, desde 15/09/2026) |
| Cálculo (retornos, TWR, TIR, patrimônio) | `lib/barolo-core.js` |
| Leitura on-chain (AAVE, Kamino, Cardano) | `lib/barolo-chain.js` |
| Tema/idioma compartilhados | `lib/barolo-ui.js` (`BaroloUI.bootTheme`/`toggleTheme(gancho)`/`applyI18n`) — carregado no `<head>` das 5 páginas |
| Preço do CoinGecko + polling | `lib/barolo-prices.js` (`BaroloPrices.get(ids,{maxAge})` / `poll(fn,ms)`) — cache `bc-px` entre as páginas; timer que faz rede usa `poll` |
| Preço nos scripts de cron (Node) | `scripts/lib/spot-prices.js` — cascata Coinbase → CoinPaprika → Yahoo → CoinGecko → último conhecido. ⚠️ fonte nova só entra com o NOME conferido |
| UX/design (cores, componentes, "quero mudar X → vá aqui") | `Design.md` |
| Páginas | `index.html` (landing pública), `portfolio_analytics.html`, `pools.html`, `emprestimos.html`, `ferramentas.html`, `relatorio.html` |
| Testes | `npm test` (`tests/*.test.js`), roda também no Actions (`tests.yml`) em todo push |
| Automação | `.github/workflows/` (networth, onchain, rb-token, briefing, benchmark, close-month, sync-emprestimos, tests, eth-sweep) |

Se precisar de contexto histórico, **buscar no CLAUDE.md por palavra-chave** (Grep), não ler inteiro.

## Regras que não podem quebrar
1. **Zero mudança de UX/visual sem perguntar ao Lucas.** Em 06/07/2026 ele rejeitou um refactor de
   design system inteiro. Corrigir bug ≠ redesenhar.
2. **Desktop intacto.** Ajuste de mobile só dentro de `@media(max-width:768px)` ou com
   `auto-fit/minmax`.
3. **JetBrains Mono em todo número.** Paleta e tokens: `Design.md §2`.
4. **Privacidade:** nunca endereço de carteira, NFT ID ou identificador único em URL pública
   (link, `src` de iframe, query string). No JavaScript pode (decisão de 05/09/2026 — não reabrir).
5. **Cálculo novo ou mudança de fórmula vai em `lib/barolo-core.js`**, não em cópia dentro de
   página. Mudou a lib → os testes de equivalência mostram o efeito.
6. **`emprestimos.html` é um bundle**, mas o shell (CSS/HTML/JS, ~149 KB) é texto editável dentro
   de uma string JS (`\n` e `\"` literais) — dá pra editar por substituição exata sem aspas nem
   quebras reais no texto novo. Os dados chegam sozinhos pela Action `sync-emprestimos.yml`.
7. **Nunca salvar HTML via proxy Cloudflare** (ofusca e-mail com `data-cfemail`).
8. **Chart.js:** canvas não entende `var(--x)` como cor (usar a cor resolvida); gráfico com
   `maintainAspectRatio:false` precisa de wrapper com altura fixa; gráfico criado em aba oculta
   mede 0×0.
9. **Ao endurecer/trocar um helper compartilhado (ex.: `escHtml`), olhe CADA chamada e rode o
   fluxo de verdade no navegador** (clicar, salvar, abrir a aba). Em 22/10 `escHtml` passou a ser
   chamado com número (`entry.week`) e só aceitava texto: o SALVAR SEMANA gravava mas estourava
   logo depois, sem aviso e sem histórico, por 3 semanas. Helper novo/alterado aceita qualquer
   valor (`String(t)`), e a tela afetada é testada clicando.

## Passo a passo
1. Ler este caderno + o item a corrigir (em `bugs.md`/`seguranca.md` ou o pedido do Lucas).
2. `git status` — anotar o que já estava modificado **antes** de começar (não é seu, não commitar).
3. `git pull --rebase --autostash origin main`.
4. Reproduzir o problema antes de mexer (no navegador ou em Node).
5. Corrigir. Se houver risco visual, perguntar antes.
6. `npm test` verde.
7. Verificar no navegador: `preview_start` com `barolo-site` (launch.json, porta 8080).
   - Console: filtrar por `Error:`; o console acumula entre navegações — para rede use
     `performance.getEntriesByType('resource')`.
   - `resize_window` antes de medir (o painel pode abrir 0×0).
   - Screenshot trava nas páginas longas/animadas → validar por DOM (`javascript_tool`).
   - CoinGecko 429 / CDN bloqueado no ambiente não é bug do site.
   - Para comparar antes/depois: `git show HEAD:<arquivo> > _<arquivo>_head.html` temporário, apagar depois.
8. Commit **só dos arquivos que você mexeu** + caderno(s) atualizados, mensagem `fix: ...` /
   `feat: ...`, com a linha de atribuição indicada pelo sistema. `pull --rebase`, `push origin main`.
   Conflito em `emprestimos.html`: `git checkout --ours emprestimos.html && node scripts/refresh-emprestimos-data.js`.
   - **Arquivo com trabalho alheio não commitado** (ex.: `index.html`/`relatorio.html` em 15/09):
     não dá `git add` nele, e `git add -p` não funciona aqui (interativo). Método que funciona
     para qualquer tipo de trecho (inclusive remoção pura): **HEAD + só os seus trechos, aplicados
     pelas posições exatas de linha** de `git diff -U0 HEAD -- <arquivo>` (de baixo para cima,
     conferindo que cada linha `-` é igual à do HEAD); grave com `git hash-object -w <tmp>` e
     `git update-index --cacheinfo 100644,<hash>,<arquivo>`. Antes de commitar, confira:
     scripts compilam, `git diff <HEAD> <hash>` tem só os seus trechos, e depois do commit
     `git diff -U0 HEAD -- <arquivo>` mostra só os trechos alheios.
   - ⚠️ **Nunca** use `git apply --cached --unidiff-zero` com parte dos trechos: ele posicionou
     inserções 8 linhas fora do lugar e o `e49aadc` foi publicado com a `renderKPIs()` quebrada
     (corrigido no `9fe0b8f`). Compilar não pega esse erro — só rodando.
   - **Teste a versão commitada, não só a da pasta:** `git show HEAD:<arquivo> > _<arquivo>_head.html`,
     abrir no preview, conferir, apagar.
   - **PowerShell 5.1 + aspas duplas na mensagem** quebra `git commit -m $msg` ("pathspec did not
     match"). Grave a mensagem num arquivo do scratchpad e use `git commit -F <arquivo>`.
9. Mover o item de "Achados em aberto" para "Resolvidos" no caderno de origem (com hash do commit).
10. Atualizar "Estado atual" e "Histórico" abaixo.

## Falsos positivos (não "corrigir")
- `depth=-1` / parênteses desbalanceados em scripts com template literal.
- Funções com o mesmo nome em IIFEs diferentes (`fmt`, `ready`, `pxAt`, `setEl`, `setLive`).
- `</script>` dentro de string JS.
- `ETH.invested` diferente do CoinGecko (migração de custo deliberada para o USDT).
- USDT/USDS com custo zero no CoinGecko (reset de março/2026).

## Estado atual (05/10/2026)
- ⚡ **Padrão `valor || fallback` é armadilha quando o valor legítimo é 0** (25/10/2026): a dívida
  da AAVE quitada ficou aparecendo como US$ 754,65 em 4 arquivos. Ao ler número do `data.js`, usar
  **`typeof x === 'number' ? x : fallback`**. Vale para dívida, LTV, qty, APY e HF (`null` = sem
  dívida, não é "sem dado"). Já corrigido onde havia; se aparecer `|| <número>` novo, é suspeito.
- **O CoinGecko caiu como fonte** (403 de WAF sem chave, no runner e no navegador). Resolvido dos
  dois lados: crons em `4ef9439`, site em `7f7ce5b`. A cascata é Coinbase → CoinPaprika → Yahoo/
  CoinGecko, e **fonte nova só entra com o NOME conferido** (XAI e SCR têm homônimos).
  Câmbio USD/BRL agora em `BaroloPrices.usdBrl()` (AwesomeAPI).
- As páginas ainda tentam o CoinGecko primeiro de propósito: se ele voltar, sparkline/7d/30d voltam
  sozinhos. O custo é 2 requisições que falham rápido e sujam o console.
- Fila de bugs: **nenhum ALTA aberto**. MÉDIA: "SOL liquida em" do briefing, merge do Diário.
- Plano de arquitetura: Fases 1–4 ✅. Fase 5 (Actions) pela metade: `networth`/`briefing` em v5 +
  Node 22; faltam `onchain.yml` e `sync-emprestimos.yml`. Fase 6 (des-bundlar) pendente.
- ⚠️ `ferramentas.html` tem trabalho não commitado de outra sessão (CSS do bloco quant do Semanal).
  Em 29/09 commitei só o meu trecho pelo método do passo 8 — o CSS dela segue na pasta, intocado.
- **Actions**: `benchmark.yml` verde (runs #48, #49 e #50). O CDI tem cascata de 3 níveis:
  BCB SGS 4391 → IPEAData (`BM12_TJCDI12`, espelho exato) → série do próprio
  `benchmark-data.js` + BrasilAPI nos meses que faltarem. ⚠️ Em 03–04/10 os **dois** hosts
  gov.br pararam de responder ao runner (respondem normal de uma máquina no Brasil — parece o
  mesmo geo-bloqueio da Binance); o BCB voltou em 05/10 (#50 em 5s, `cdiEstimados: []`). Se
  sumir de novo, o nível 3 cobre: a BrasilAPI dá a taxa ANUAL e o mensal sai da fórmula oficial
  do CDI (dias ÚTEIS, base 252) — conferida contra o dado real, deu 0,1 para 10/26, idêntico ao
  BCB. Mês estimado fica listado em `cdiEstimados` para nunca passar por oficial.
  Os outros crons (`fetch-onchain`, `fetch-briefing`, `spot-prices`) já tratavam rejeição do
  `fetch` — conferido.
- ⚠️ **"Re-run" do GitHub replaya o COMMIT ORIGINAL do run** — re-rodar um run antigo NUNCA testa
  uma correção nova (custou 3 tentativas vermelhas no #47). Para testar fix de Action: **Run
  workflow** na `main`, ou um gatilho `push` com `paths` no próprio workflow (foi o que o
  `benchmark.yml` ganhou). Mesma armadilha já registrada para o `onchain.yml`.

## Histórico (mais recente no topo)
- 14/12/2026 — **aportes de dezembro fora dos gráficos**: os dados estavam certos, mas ROI do topo, Benchmark e retorno sobre capital liam só a curva fechada (8.379 em vez de 8.971) e Evolução/DCA/Curva usavam custo de aquisição no ponto de hoje. Agora `data.js` deriva `invested` de `contributions` (após 09/26) e o dashboard usa `curveNow()`/`aporteNow()`. No caminho: stables zeradas viravam US$ 1.602,52 (`|| reserva`) na landing e no relatório. Testes novos em `data.test.js` e `pages.test.js`.
- 14/12/2026 — **pool cbBTC/WBTC (Base) na Mesa**, a pedido do Lucas. Uniswap v3 0,01% entra fixa via lista `WATCH` em `scripts/fetch-mesa.js` (fica abaixo do filtro de TVL ≥ 1M: ~US$ 118 mil). Aparece em "Pools chatas" com "sua lista" e no Laboratório com painel próprio de par 1:1 (taxa, profundidade, paridade; sem range em σ nem LVR). Outra pool a acompanhar = mais uma linha em `WATCH`.
- 12/12/2026 — **Mesa e Terminal sumiam do menu em Empréstimos**: o bundle ficou com o menu antigo quando as duas páginas entraram. Links inseridos no shell e teste novo em `tests/pages.test.js` compara o menu de todas as páginas internas. ⚠️ Página nova no menu = incluir também no `emprestimos.html`.
- 04/12/2026 — **`emprestimos.html`: a pagina de lending mostrava junho**. O achado de 28/11 dizia que so as quantidades nao saiam do `data.js`; na verdade eram tres bugs, e **dois apareciam mesmo com as APIs no ar**: (1) a divida da AAVE lia so `borrow.USDC` nos DOIS caminhos, entao com a divida em **GHO** o card dizia **0,00 USDC @ 0,00%**; (2) `updateLiqPrices` tinha a Kamino **fixa em junho** (`kSol=23.36, kUsds=302.25, kBorrow=815.97`), exibindo auto-repay **$29,97** contra **$25,51** reais — o numero de risco mais importante da pagina, 17% errado; (3) quantidades, HF e token nunca vinham do `data.js`, entao com a API fora a pagina voltava ao baseline de **20/06** (WETH 2,16 · USDT 1.300 · SOL 23,36 · HF 5,00). Agora tudo deriva do `data.js` embutido e o fetch ao vivo so refina por cima; o token da divida e descoberto varrendo `borrow` (ja foi GHO→USDC→USDG→USDC→GHO). Conferido headless contra o print do mesmo dia: **LTV 33,2% (app 33,27%) e auto-repay $25,51 exato**. 13 writes em ids que nao existem mais no DOM removidos/ignorados. 198/198 testes. 🔹 Licao: um achado de ‘so aparece quando a API cai’ merece conferir se o caminho AO VIVO tem o mesmo defeito — aqui tinha.
- 24/11/2026 — **"problemas de run" no Pages (#132, #133, #134)**: duas causas. (1) o `deploy-pages` consultava a lista de artefatos 1 s após o upload e a API do GitHub ainda não listava ("No artifacts named github-pages were found") — upload ok, deploy falhando, intermitente (já tinha acontecido em 12/11; o `cancel-in-progress: false` de 12/11 NÃO resolvia, pois essas execuções não foram canceladas). (2) "Re-run jobs" subia um 2º artefato `github-pages` na MESMA execução → "Artifact count is 2", então re-rodar nunca funcionava. Correção em `pages.yml` (`083872b`): artefato `github-pages-<tentativa>`, passo que espera o artefato aparecer na API (até 90 s) e 2ª tentativa automática do deploy após 30 s; `actions: read` só para listar. Run #136 passou. ⚠️ Não diagnostique falha de Pages só pelo topo da tela: abrir as **anotações** do job (ou `/check-runs/<job>/annotations`) mostra a mensagem real.
- 13/11/2026 — **botão SALVAR SEMANA (ferramentas → Semanal) "não salvava"**: o texto era gravado no `localStorage`, mas `swRenderHistory` chamava `escHtml(entry.week)` com número e `escHtml` só aceitava texto → `t.replace is not a function`, sem "✓ SALVO" e sem a lista de semanas (também ao abrir a aba). Causa: minha varredura de 22/10 (`31ad424`). `escHtml` agora aceita qualquer valor; teste em `tests/ferramentas-semanal.test.js` (a versão antiga estoura nele) — `23a36f5`. Nenhum texto do Lucas se perdeu: já estava no `localStorage`.
- 29/10/2026 — **o patrimônio não somava o LP** no dashboard (`_livePortfolioGross`) nem no relatório (`netTotal`): com a pool ETH/USDC v4 aberta, os dois mostravam US$ 743 a menos, e no dashboard os 4 cards (SPOT+POOLS+STABLES−DÍVIDAS) não fechavam com o Patrimônio Líquido. O comentário do código já dizia "já inclui LP" — deixou de ser verdade quando o token da pool passou a sair dos holdings (regra 11 do /prints). `pools.html` e `scripts/fetch-networth.js` estavam certos (usam `BaroloCore.netWorth`); as outras duas páginas eram as divergentes. Ficou invisível de 28/08 a 29/10 por não haver pool aberta.
- 25/10/2026 (2) — sparklines: `Canvas is already in use` resolvido **cancelando o rAF pendente** (`cancelAnimationFrame`), não com mais `destroy()` — a causa era a fila de dois `requestAnimationFrame` do segundo `renderUI`. ⚠️ No Browser pane o rAF **não dispara**, então a verificação foi com fila de rAF manual (substituir `requestAnimationFrame`/`cancelAnimationFrame`, chamar `renderTable` 2x e drenar): HEAD 1 erro, corrigido 0 erros e 13 sparklines desenhadas.
- 25/10/2026 — **dívida da AAVE quitada aparecia como US$ 754,65 em todo o site**: a raiz era `valor || fallback`, e `0` é falsy em JS. Corrigido em 4 arquivos (portfolio, empréstimos, relatório, pools) trocando por `typeof === 'number'`; de quebra, 3 legendas fixas viraram dinâmicas (card DÍVIDAS, card POOLS LP e o sub do HF com a liq. LTV da Kamino, que dizia 77,2% quando hoje é 80%). Card DÍVIDAS **−$1.211 → −$457**, HF **5,00 → "—"**, patrimônio **$8.613 → $9.347**.
- 21/10/2026 — calculadora "Taxas cobrem o LVR?" no Sizing & Risk (ferramentas): `BaroloCore.lvrRate`/`lvrBreakEvenVol` (fórmula do paper arXiv 2208.06046, conferida: σ²/8 no range cheio) + 4 testes + i18n PT/EN; pedido do Lucas, aditivo (nenhum elemento existente mudou).
- 05/10/2026 — CDI ganha o nível 3 da cascata (arquivo + BrasilAPI pela fórmula oficial em dias úteis): sem ele o CDI de outubro congelaria em 0,05, porque os dois hosts gov.br pararam de responder ao runner — `fc2aeb9`.
- 03/10/2026 — CDI em cascata (BCB → IPEAData → arquivo) e `benchmark.yml` passa a rodar no push do próprio script; run #48 verde com o CDI vindo do IPEAData — `d89c984`.
- 03/10/2026 — `benchmark.yml` deixa de cair num blip do BCB: `fetchWithRetry` passa a repetir rejeição do `fetch` (rede), e o CDI vira não-fatal (reaproveita a série do próprio `benchmark-data.js`, que é histórica, com `::warning::`) — `cc4a363`.
- 29/09/2026 — preço ao vivo do site em cascata + câmbio USD/BRL; fecha o ALTA do navegador — `7f7ce5b`.
- 29/09/2026 — preço dos crons em cascata (CoinGecko passou a dar 403); bloqueio no navegador registrado como ALTA — `4ef9439`.
- 16/09/2026 — aba Pools APY removida do ferramentas (não usada; The Graph desligado) — `fdc603c`.
- 16/09/2026 — simulador de Cenários parte do preço e do patrimônio atuais (BTC e stables incluídos, pool fechada tratada) — `f863c6f`.
- 16/09/2026 — HF da calculadora de liquidação e do simulador de cenários na fórmula oficial da Aave (CF por ativo) — `429a5ba`. ⚠️ `String.replace` com `$'` no texto novo duplica o resto do arquivo: usar `split().join()`.
- 16/09/2026 — os 3 MÉDIA de valor fixo de 20/06: executive bar do portfolio (`d2d83ab`), calculadora de liquidação e alertas do ferramentas (`3f2b996`).
- 16/09/2026 — Fase 4: preço compartilhado e polling em `lib/barolo-prices.js` (5 páginas), Etherscan morto do pools removido, logo em um tamanho, relatório para de apagar o `spark7d`; zero mudança de UX — `0121e9e`.
- 15/09/2026 — Fase 3: tema e idioma compartilhados em `lib/barolo-ui.js` (5 páginas), moeda morta de pools/ferramentas removida; zero mudança de UX, conferido nas 5 páginas — `b4523fa`.
- 15/09/2026 — histórico de pools vira fonte única (`data.js → poolHistory`); relatório agrega dela e para de divergir — `b97e713`.
- 15/09/2026 — pools: removidas `fetchAaveData`/`fetchKaminoData` (285 linhas mortas, −6 chamadas de rede) — `f84856b`.
- 15/09/2026 — pools: Meta de Alocação usa `BaroloCore.netWorth` (fim do `QTYS` de junho e do US$ 1 por token sem preço) — `a80a193`.
- 15/09/2026 — pools: tabela "Colateral em Empréstimos" + nota leem o `data.js` ($8.638 → $10.358) — `aab2279`.
- 15/09/2026 — relatório: custo das stables vem do `data.js` (P&L do PDF +$2.033 → +$437) — `4b700a8`.
- 15/09/2026 — relatório: bloco de lending/dívida/caixa/período passa a ler o `data.js` — `e49aadc` (publicado quebrado: blocos deslocados pelo stage parcial) + `9fe0b8f` (correção).
- 15/09/2026 — landing: card "Portfolio Assets" lia o cache de preços errado (+53,8% → +4,9%) — `7b1902d`.
- 15/09/2026 — `/fecharmes` reescrito para a arquitetura atual (curva automática, sem `monthlyReturns`).
- 15/09/2026 — caderno criado.
