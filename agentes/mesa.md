# Caderno — Mesa DeFi diária

> Lido pela tarefa agendada **"Mesa diária"** (todo dia ~08:10) e pelo comando `/mesa`.
> **Atualizar "Estado atual", "Diário" e "Backlog" no fim de toda execução.**

## O que é
`mesa.html` é o painel de operação ao vivo (regime, sugestões de ação, alertas, colateral, APYs, laboratório de
pools, quant). A rotina diária faz três coisas: **(1) confere** que os dados chegaram, **(2) lê** a Mesa e
registra o que mudou desde ontem, **(3) melhora** o projeto em um passo pequeno por dia.

## Passo a passo da rotina
1. `git pull --rebase --autostash origin main` e `git status` (outra sessão pode estar mexendo na pasta).
2. **Saúde dos dados** — `mesa-dados.json` e `yields.json` com `generatedAt` de hoje? Se não (a Action `mesa.yml`
   falhou), rodar `node scripts/fetch-mesa.js`, e commitar **só** esses dois arquivos.
   Conferir também `networth-history.json` (último ponto de hoje ou ontem) e `briefing.json`.
3. `npm test` — se falhar, registrar em `agentes/bugs.md` → "Achados em aberto" e **não** fazer a melhoria do dia.
4. **Leitura** — `node scripts/mesa-report.js --json` (roda o mesmo código da página). Comparar com a linha de
   ontem no Diário: regime, vereditos de cada frente e alertas novos/resolvidos.
5. **Melhoria do dia** — pegar o item de maior prioridade do Backlog marcado `[auto]` e fazer, seguindo as regras
   abaixo. Item sem `[auto]` só é proposto no relatório (o Lucas decide no chat).
6. Atualizar este caderno, commitar só os arquivos da rotina, `npm test` verde, push na main.
7. **Relatório final** (curto, em português, sem jargão): o regime, o que mudou desde ontem, as sugestões que
   estão "Excelente"/"Evitar", alertas novos, a melhoria feita (ou proposta) e qualquer falha de dado.

## O que a rotina PODE fazer sozinha
- Rodar `scripts/fetch-mesa.js` e commitar `mesa-dados.json`/`yields.json`.
- Atualizar este caderno.
- Uma melhoria `[auto]` por dia, só em `mesa.html`, `scripts/fetch-mesa.js`, `scripts/mesa-report.js`,
  `.github/workflows/mesa.yml` e `tests/` — com `npm test` verde e conferida rodando o `mesa-report.js`.

## O que a rotina NUNCA faz sem o Lucas
- Mexer em posições (`data.js`), em `emprestimos.html` (bundle) ou em outras páginas do site.
- Mudar **regras, pisos, pesos ou limiares** das sugestões (HF ≥ 3, 2σ, 60% de concentração, notas de corte…).
  Isso é estratégia dele — propor no relatório.
- Reintroduzir "não tomar dívida em acumulação": o looping na queda é estratégia dele (corrigido em 25/11/2026).
- Colocar endereço de carteira ou identificador único em URL. Commitar arquivo que não é da rotina.

## Estado atual (02/12/2026)
Regime: zona de fundo, tendência de baixa (score 0,08, F&G 12). BTC US$ 59,9 mil · ETH US$ 1.681 · SOL US$ 72,40.
Liquidez americana neutra (2/5) → piso HF 3 / 2σ. Compra: BTC Excelente (100), SOL e HYPE Excelente (77, colados no
corte de 75), ETH Bom (82, limitado: 69% do risco). Venda: Evitar. Pools: **caíram para Neutro** (compra escalonada SOL
50: RSI do SOL saiu de 41, taxa não paga o LVR e não há stable livre). Empréstimos: looping ETH na AAVE Bom (71; borrow
GHO 6,07% > 5%; espaço ~US$ 1.319 até HF 3, HF 9,46); Kamino Evitar (SOL liquida US$ 25,51, 1,70σ). LST Excelente (75).
CoinGecko em dia (US$ 0,39). Fechamento de novembro rodou hoje. Carteira (TWR): tendência +29% a.a. (R² 0,41), hoje 43%
abaixo da linha.

## Diário (1 linha por dia, mais recente em cima, manter ~30)
- 02/12/2026 — **Pools Bom → Neutro** (compra escalonada SOL 63 → 50: RSI diário do SOL 41, taxa não paga o LVR, sem stable). SOL 100 → 77 (segue Excelente, perto do corte) · BTC 100 / HYPE 77 Excelente, ETH Bom 82 · Venda Evitar · looping ETH 88 → 71 (segue Bom; GHO a 6,07%) · Kamino Evitar · LST Excelente 75. Alertas: **resolvido** "fechamento do mês" (rodou hoje) e CoinGecko caiu de US$ 86 para US$ 0,39 (lançado); demais iguais. Sem rotina em 29/11–01/12. Dados das Actions de hoje chegaram no horário.
- 28/11/2026 — sem mudança de faixa. SOL 86 → 100 (segue Excelente) · BTC 100 / HYPE 77 Excelente, ETH Bom 82 · Venda Evitar · Pools Bom (SOL e cbBTC 63) · Empréstimos Bom (looping ETH 88; Kamino Evitar 41) · LST Excelente 75. Alertas: **resolvido** o do aporte de sexta (aportes de 20 e 27/11 lançados); **novo** info "Fechamento do mês em 3 dias"; CoinGecko com US$ 86,07 a lançar. Actions de 27/11 rodaram tarde (19h UTC) e as de 28/11 não tinham rodado às 12:36 UTC → regerado à mão.
- 27/11/2026 — **HYPE Bom → Excelente** (77, cutoff 75; oscila na fronteira — ontem às 19h estava Bom, de manhã Excelente). Resto igual: regime fundo (0,08, F&G 11) · Compra BTC 100 / SOL 86 Excelente, ETH Bom 82 · Venda Evitar · Pools Bom (SOL 63) · Empréstimos Bom (looping ETH 88; Kamino Evitar 41, 1,70σ) · LST Excelente 75 · os mesmos 6 alertas de atenção. Action não rodou até 13:50 UTC → dados regerados à mão. Sexta: aporte de R$ 50 pendente (último DCA 13/11).
- 26/11/2026 — sem mudança de faixa. Regime fundo (0,08, F&G 13) · Compra Excelente (BTC 100, SOL 100, HYPE 82) · Venda Evitar · Pools Bom (compra escalonada SOL 63) · Empréstimos Bom (looping ETH AAVE 88; Kamino Evitar 41) · LST Excelente · 6 alertas de atenção (mesmos de ontem). Dados da Action não tinham chegado às 11h UTC → regerados à mão.
- 25/11/2026 — criação. Regime fundo (0,08) · Compra Excelente (BTC) · Venda Evitar · Pools Bom (compra escalonada SOL) · Empréstimos Bom (looping ETH AAVE) · 6 alertas de atenção.

## ⚡ Regra do Lucas (26/11/2026) — a LIQUIDEZ AMERICANA calibra o piso do HF
Palavras dele: *"a liquidez do mercado americano pode nos dizer melhor se o HF dos empréstimos pode ser mais
apertada ou mais leve"*. A ideia é dele e está aceita; **os números abaixo são a minha proposta, ainda sem o OK
dele**.
  ✅ **APROVADO E LIGADO em 26/11/2026** (*"Sim, ligue"*): `fetch-mesa.js` grava `mesa-dados.json → liquidity` e a Mesa
  usa `loopFloor()` em `loopCapacity()`, no playbook, no alerta "Liquidez" e na tabela macro.
- **Leitura (FRED, sem chave, semanal):** liquidez líquida do Fed = balanço (`WALCL`) − reverse repo (`RRPONTSYD`)
  − conta do Tesouro (`WTREGEN`), tendência de 4 e 13 semanas · condições financeiras (`NFCI`: negativo = frouxo)
  · juro real 10a (`DFII10`) subindo ou caindo · dólar 3m (`DTWEXBGS`) · M2 a.a. (`WM2NS`).
- **Proposta de piso** (looping): liquidez **expandindo** (≥ 3 sinais a favor) → HF ≥ 2,5 na AAVE / 1,5σ na Kamino ·
  **neutra** → HF ≥ 3 / 2σ (o atual) · **apertando** (≤ 1 a favor) → HF ≥ 4 / 2,5σ. **Piso absoluto: HF 2,0.**
- Reavaliar **semanal**, não diário (liquidez anda devagar; evita mudar o piso por ruído). Mudança de faixa entra
  como alerta na Mesa e no relatório da rotina.
- **Leitura de 26/11/2026 (FRED via Node; o `curl` trava no FRED, usar `fetch`):** liquidez líquida do Fed
  US$ 5,83 tri, +23 bi em 4 sem e +33 bi em 13 sem (quase parada, levemente a favor) · reverse repo **US$ 0,3 bi
  (zerado — o colchão acabou, novo aperto sai direto das reservas)** · NFCI −0,444 (frouxo, mas apertando desde
  −0,542) · juro real 10a 2,79% (era 2,38% há 3 meses, contra) · dólar +4,7% em 3m (contra) · M2 +6,5% a.a.
  (a favor). **2 de 5 a favor → faixa neutra → piso continua HF 3 / 2σ**, com viés de aperto.
- Limitação honesta: a relação liquidez → cripto é forte em médio prazo, mas com defasagem de semanas e já falhou
  em janelas curtas. Ela ajusta a folga, não substitui o piso absoluto.

## Backlog de melhorias (prioridade de cima para baixo)
- [x] **Piso do HF calibrado pela liquidez americana** — ✅ ligado em 26/11/2026 (regra acima) — `fetch-mesa.js` gravar `mesa-dados.json → liquidity`
  (WALCL/RRP/TGA/NFCI/DFII10) e a Mesa trocar o piso fixo de `loopCapacity()` pelo piso da faixa. *(esperando o OK
  do Lucas nos números)*
- [ ] **Backtest das sugestões de compra** — "Excelente" de compra contra DCA fixo de sexta, em BTC/ETH/SOL desde 2022
  (QUANT.md §4 regra 5: regra nova só com backtest). Resultado vai para QUANT.md §5. *(propor ao Lucas antes de mudar pesos)*
- [x] **Histórico dos vereditos** — ✅ 26/11/2026: guardado dentro do `mesa-dados.json → verdictHistory` (já publicado,
  dispensa mexer no build-pages.js). `mesa.yml` roda `mesa-report.js --history` depois do fetch (só grava se preços,
  AAVE e Kamino vierem completos); `fetch-mesa.js` preserva o campo; a Mesa mostra "X desde dd/mm" no "Por quê" e no
  tooltip do veredito.
- [x] (registrado em agentes/bugs.md em 25/11 — fica com o /corrigir) **Bug no `fetch-briefing.js`**: AAVE aparece com dívida 0 e HF vazio (só lê borrow em USDC; hoje é GHO) — afeta o
  card "E daí, pra mim?" do pools.html. *(é fora da Mesa: registrar em bugs.md para o /corrigir)*
- [x] **CAGR da tendência** — ✅ 27/11/2026: `fetch-mesa.js → ta[k].trend` (cagr, IC 95%, R², distância da linha) e bloco
  na seção de tendência da Mesa (`trendCagrHtml`). Marca "linha fraca" quando R² < 0,3.
- [x] **CAGR da tendência com janela longa** — ✅ 28/11/2026: `fetch-mesa.js → ta[k].trendLong` (5 janelas da Coinbase,
  ~1.495 dias) e segunda tabela na Mesa. TA do motor de sugestões continua nos 299 dias (nada mudou nos vereditos).
- [x] [auto] **CAGR da tendência do portfólio** — ✅ 02/12/2026: `portTrend()` na Mesa (seção de tendência), regressão de ln do índice TWR mensal; hoje +29% a.a. (IC 19–39%, R² 0,41), 43% abaixo da linha. Item original: — sobre o índice TWR (Dietz mensal da `wealthCurve`, `lib/barolo-core.js`),
  não sobre o patrimônio cru (que sobe com aporte). Mostrar junto das linhas de BTC/ETH/SOL.
- [ ] [auto] **Notificação** quando um veredito mudar de faixa ou surgir alerta crítico (via PushNotification na rotina).
- [ ] **Funding e open interest** (velo/coinglass) como critério da venda fracionada e do looping — testar fonte no runner antes.
- [ ] [auto] Testes do motor de sugestões (`tests/mesa.test.js`) com quant/yields fixos — trava regressão no `buildActions`.

## Histórico da rotina
- 02/12/2026 — dados no horário; melhoria: CAGR da tendência da carteira (TWR). Preview recusado nesta execução → conferido por Node + testes.
- 28/11/2026 — Actions da manhã sem rodar até 12:36 UTC → regerado à mão; melhoria: CAGR da tendência em janela longa (~4 anos).
- 27/11/2026 — Action da Mesa sem rodar até 13:50 UTC (2º dia seguido) → regerado à mão; melhoria: CAGR da tendência.
- 26/11/2026 — `quant.json` renomeado para **`mesa-dados.json`**: bloqueadores de anúncio (Brave Shields/uBlock, regra do Quantcast "quant.js") bloqueavam o arquivo no navegador do Lucas e a Mesa ficava sem Compra/Venda/Pools/Quant. Não voltar ao nome com "quant".
- 26/11/2026 — 1ª rotina diária: dados regerados (Action ainda não tinha rodado), sem mudança de veredito; melhoria: histórico dos vereditos.
- 26/11/2026 — regra de liquidez × piso do HF aprovada e ligada (hoje: neutra 2/5 → HF 3 / 2σ; AAVE com ~US$ 1.206 de espaço).
- 25/11/2026 — caderno criado; tarefa agendada "Mesa diária" (08:10).
