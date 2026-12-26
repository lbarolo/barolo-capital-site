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
   falhou), rodar `node scripts/fetch-mesa.js`, e commitar **só** esses dois arquivos. Escrever no Diário
   "Action atrasada" e, **se ontem também estava**, avisar o Lucas na notificação e no relatório (2 dias seguidos).
   Desde 03/12/2026 a `mesa.yml` tenta 4 vezes de madrugada (01:20, 04:20, 07:20, 10:20 UTC) porque o GitHub atrasa
   o cron de 2,5 a 22 horas; com isso o normal passa a ser os dados já estarem prontos às 08:10.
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

## Estado atual (26/12/2026)
Sem queda forte nas últimas 24h. Regime: zona de fundo, tendência de baixa (score 0,05, F&G 15, MVRV 0,99). Liquidez americana
neutra (2 de 5, dado de 16/12) → piso HF 3 / 2σ. Compra: BTC e SOL Excelente (86), HYPE Bom (68), ETH Bom (68, 67% do risco).
Venda: Evitar. Pools: Bom só pela Neutra ETH/USDC (67, na fronteira: a taxa empata até vol de 82%, hoje 77%); compras escalonadas
em 31 (Evitar). Empréstimos: looping ETH Bom (88; espaço ~US$ 1.242, HF 8,97 estimado); Kamino Evitar (1,62σ, SOL liquida
US$ 21,17, borrow 5,69%). LST Excelente (75, na fronteira: ganho de US$ 31/ano). VaR95 30d −44%. CoinGecko US$ 5,84 a lançar.
Patrimônio ~US$ 6.656, dívida US$ 1.014. Dados no horário (08:02 UTC). `npm test` 222/222.
⚠️ **AAVE segue sem leitura ao vivo no relatório e o histórico de vereditos segue parado em 17/12** (causa e proposta no Backlog).

## Diário (1 linha por dia, mais recente em cima, manter ~30)
- 26/12/2026 — **sem mudança de faixa.** BTC/SOL 86 Excelente · ETH 68 Bom (67% do risco) / HYPE 68 Bom · Venda Evitar · Pools Bom (Neutra ETH/USDC 67, na fronteira; escalonadas 31, Evitar) · looping ETH 88 Bom (espaço US$ 1.232 → 1.242, HF 8,92 → 8,97) · Kamino Evitar (1,64σ → 1,62σ, SOL liquida US$ 21,17) · LST 75 Excelente. F&G 15. Patrimônio US$ 6.638 → 6.656. Alertas: sem alerta novo; borrow da Kamino 5,66% → 5,69%; VaR 30d −43% → −44%; CoinGecko US$ 6,01 → 5,84. Dados no horário; **AAVE sem leitura ao vivo** e histórico de vereditos parado desde 17/12.
- 25/12/2026 — **Pools Neutro → Bom** (Neutra ETH/USDC 42 → 67: ETH andou −7% em 30d, abaixo do corte de 10%; fronteira, já foi e voltou em 21–22/12) e **HYPE Excelente → Bom** (77 → 68: posição na faixa de 90d em 34%). BTC/SOL 86 Excelente · ETH 68 Bom (66% do risco) · Venda Evitar · looping ETH 88 Bom (espaço US$ 1.169 → 1.232, HF 8,61 → 8,92) · Kamino Evitar (1,61σ → 1,64σ, SOL liquida US$ 21,17) · LST 75 Excelente. F&G 10 → 15. Patrimônio US$ 6.396 → 6.638. Alertas: sem alerta crítico; info "Fechamento do mês em 7 dias"; borrow da Kamino 6,01% → 5,66%; VaR 30d −45% → −43%; CoinGecko US$ 5,89 → 6,01. Dados no horário; **AAVE sem leitura ao vivo** e histórico de vereditos parado desde 17/12. Comparação com 23/12 (sem linha da rotina em 24/12). Sexta-feira.
- 23/12/2026 — **LST Neutro → Excelente** (50 → 75, na fronteira: ganho US$ 27 → 30/ano, corte US$ 30). Frente Pools segue Neutro (Neutra ETH/USDC 42), mas as compras escalonadas SOL/cbBTC caíram 44 → 31 (Evitar). BTC 100 → 86 / SOL 86 / HYPE 77 Excelente · ETH 68 Bom (67% do risco) · Venda Evitar · looping ETH 88 Bom (espaço US$ 1.108 → 1.169, HF 8,32 → 8,61) · Kamino Evitar (1,54σ → 1,61σ, SOL liquida US$ 21,17). F&G 12 → 10. Patrimônio US$ 6.093 → 6.396. Alertas: sem alerta novo; borrow da Kamino 9,19% → 6,01%; VaR 30d −48% → −45%; CoinGecko US$ 5,68 → 5,89. Dados no horário; **AAVE sem leitura ao vivo** e histórico de vereditos parado desde 17/12.
- 22/12/2026 — **Pools Bom → Neutro** (Neutra ETH/USDC 67 → 42: ETH andou −16% em 30d, acima do corte de 10%) e **LST Excelente → Neutro** (75 → 50: ganho caiu para US$ 27/ano, corte US$ 30). BTC 86 → 100 / SOL 86 / HYPE 77 Excelente · ETH 68 Bom (66% do risco) · Venda Evitar · looping ETH 88 Bom (espaço US$ 1.128 → 1.108, HF 8,42 → 8,32) · Kamino Evitar (1,54σ, SOL liquida US$ 21,16). F&G 14 → 12. Patrimônio US$ 6.164 → 6.093. Alertas: **resolvido** liquidez sem leitura (neutra, 2/5); borrow da Kamino a 9,19%; VaR 30d −45% → −48%; CoinGecko US$ 5,78 → 5,68. Dados no horário, mas **AAVE sem leitura ao vivo** e histórico de vereditos parado desde 17/12.
- 21/12/2026 — **Pools Neutro → Bom** (Neutra ETH/USDC 42 → 67: ETH andou −10% em 30d, bem no corte, e a taxa passou a pagar o LVR; fronteira, pode voltar). BTC/SOL 86 / HYPE 77 Excelente · ETH 68 Bom (67% do risco) · Venda Evitar · looping ETH 88 Bom (espaço US$ 1.225 → 1.128, HF 8,88 → 8,42) · Kamino Evitar (SOL liquida US$ 21,16) · LST 75 Excelente. F&G 12 → 14. Patrimônio US$ 6.543 → 6.164. Alertas: sem alerta novo; liquidez sem leitura (2º dia); VaR 30d −44% → −45%; CoinGecko US$ 6,09 → 5,78. Dados no horário; testes verdes de novo.
- 19/12/2026 — **sem mudança de faixa.** BTC/SOL 100 → 86 (seguem Excelente) / HYPE 77 Excelente · ETH 68 Bom (67% do risco) · Venda Evitar · Pools: frente Neutro (cbBTC 44; Neutra ETH/USDC 42; escalonadas ETH/SOL 44 → 31, Evitar) · looping ETH 71 → 88 Bom (espaço US$ 1.081 → 1.225, HF 8,20 → 8,88) · Kamino Evitar (SOL liquida US$ 21,16) · LST 75 Excelente. F&G 10 → 12. Patrimônio US$ 5.925 → 6.543 (aporte de 18/12 + alta). Alertas: **novo** sem leitura de liquidez (FRED fora; piso neutro); VaR 30d −49% → −44%; CoinGecko US$ 3,29 → 6,09. Dados no horário, mas **teste do Cardano vermelho** (pool ID no cardano.json) e AAVE ao vivo sem resposta no relatório.
- 18/12/2026 — **sem mudança de faixa.** BTC/SOL 100 / HYPE 77 Excelente · ETH 68 Bom (risco 66% → 67%) · Venda Evitar · Pools: frente Neutro (escalonadas ETH/SOL/cbBTC 44; Neutra ETH/USDC 42) · looping ETH 71 Bom (espaço US$ 1.077 → 1.081, HF 8,25 → 8,20) · Kamino Evitar (SOL liquida US$ 21,15) · LST 75 Excelente. F&G 8 → 10. Patrimônio US$ 5.982 → 5.925. Alertas: sem alerta novo; aporte de sexta em dia. Dados no horário; sexta-feira.
- 17/12/2026 — **sem mudança de faixa na frente.** BTC 91 → 100 / SOL 91 → 100 / HYPE 77 Excelente · ETH 73 → 68 (segue Bom, 66% do risco) · Venda Evitar · Pools: frente segue Neutro; compras escalonadas ETH/SOL/cbBTC 31 → 44 (Evitar → Neutro) e passaram a ser as melhores · looping ETH 71 Bom (espaço US$ 1.002 → 1.077, HF 7,91 → 8,25) · Kamino Evitar (SOL liquida US$ 21,15) · LST 75 Excelente. F&G 6 → 8. Patrimônio US$ 5.701 → 5.982. Alertas: VaR 30d −50% → −49%; sem alerta novo. Dados no horário.
- 16/12/2026 — **sem mudança de faixa.** BTC 100 → 91 / SOL 91 / HYPE 77 Excelente · ETH 82 → 73 (segue Bom, 66% do risco) · Venda Evitar · Pools: frente segue Neutro, mas a melhor virou Neutra ETH/USDC (42); compras escalonadas ETH/cbBTC 44 → 31 (Evitar) · looping ETH 71 Bom (espaço US$ 1.020 → 1.002, HF 8,03 → 7,91) · Kamino Evitar (SOL liquida US$ 21,15) · LST 75 Excelente. F&G 5 → 6. Patrimônio US$ 5.778 → 5.701. Alertas: VaR 30d −51% → −50%; sem alerta novo. Dados no horário.
- 15/12/2026 — **sem mudança de faixa.** ETH 68 → 82 (segue Bom, 66% do risco) · BTC 100 / SOL 100 → 91 / HYPE 77 Excelente · Venda Evitar · Pools: compra escalonada ETH/cbBTC 44 (Neutro); SOL 44 → 31 (Evitar, sem mudar a frente) · looping ETH 71 Bom (espaço US$ 1.090 → 1.020, HF 8,36 → 8,03) · Kamino Evitar (SOL liquida US$ 21,15) · LST 75 Excelente. F&G 6 → 5. Patrimônio US$ 6.037 → 5.778. Alertas: VaR 30d −47% → −51%; sem alerta novo. Dados no horário.
- 14/12/2026 — **sem mudança de faixa.** ETH 82 → 68 (segue Bom: RSI diário 38, saiu do sobrevendido; 66% do risco) · BTC/SOL 100 / HYPE 77 Excelente · Venda Evitar · Pools: compra escalonada ETH/SOL/cbBTC 44 (Neutro) · looping ETH 71 Bom (espaço US$ 1.111 → 1.090, HF 8,45 → 8,36) · Kamino Evitar (SOL liquida US$ 21,15) · LST 75 Excelente. F&G 7 → 6. Alertas: VaR 30d −48% → −47%; sem alerta novo. Dados no horário.
- 12/12/2026 — **HYPE Bom → Excelente** (68 → 77, na fronteira do 75). BTC/SOL 100 Excelente · ETH 82 Bom (66% do risco) · Venda Evitar · Pools: compra escalonada ETH/SOL/cbBTC 44 (Neutro) · looping ETH 71 Bom (espaço US$ 1.052 → 1.111, HF 8,15 → 8,45) · Kamino Evitar (SOL liquida US$ 25,53 → 21,14 com o depósito de 11/12, ainda abaixo de 2σ) · LST 75 Excelente. F&G 5 → 7. Alertas: CoinGecko US$ 1,41 → 3,25; sem alerta novo. Dados no horário.
- 11/12/2026 — **sem mudança de faixa.** ETH 59 → 82 (segue Bom, limitado pelos 67% do risco) · BTC 100 / SOL 91 → 100 Excelente · HYPE 68 Bom · Venda Evitar · Pools: compra escalonada ETH/SOL/cbBTC empatadas em 44 (Neutro) · looping ETH 71 Bom (espaço US$ 1.077 → 1.052, HF 8,28 → 8,15) · Kamino Evitar · LST 75 Excelente (segue na fronteira). F&G 5. Alertas: VaR 30d −46% → −48%; sem alerta novo. Dados no horário; sexta-feira.
- 10/12/2026 — **LST Neutro → Excelente** (50 → 75, de novo na fronteira do "> US$ 30") e **Pools: melhor passou de Neutra ETH/USDC (42 → 17, Evitar) para compra escalonada cbBTC (44, Neutro)** — a frente segue Neutro. ETH 73 → 59 (segue Bom: RSI 35 no corte, queda ainda acelerando) · BTC 91 → 100 / SOL 91 Excelente · HYPE 68 Bom · Venda Evitar · looping ETH 71 Bom (espaço US$ 1.046 → 1.077, HF 8,14 → 8,28) · Kamino Evitar (1,33σ). F&G 7 → 5. Alertas: VaR 30d −48% → −46%; sem alerta novo. Dados no horário; internet de volta (o commit local de 09/12 subiu no rebase).
- 09/12/2026 — **rotina sem internet** (GitHub, Coinbase e mcp.aave.com não resolvem DNS às 13:47 UTC). Sem pull, sem dados de hoje, sem leitura: `mesa-report.js` trava sem rede (timeout de 100 s). Vereditos não conferidos — valem os de 08/12. `npm test` 200/200 verde (local). Não dá para saber se a Action de hoje rodou.
- 08/12/2026 — **LST Excelente → Neutro** (75 → 50: ganho anual caiu para US$ 30, bem no corte "> US$ 30") e **Pools Evitar → Neutro** (Neutra ETH/USDC 42: a taxa passou a empatar o LVR por 1 p.p.; ETH −32% em 30d). As duas mudanças estão na fronteira — podem voltar amanhã. BTC/SOL 91 Excelente · ETH 73 / HYPE 68 Bom · Venda Evitar · looping ETH 71 Bom (espaço US$ 1.085 → 1.046, HF 8,32 → 8,14) · Kamino Evitar (1,33σ). F&G 6 → 7. Alertas: VaR 30d −46% → −48%; sem alerta novo. Dados no horário.
- 07/12/2026 — **HYPE Excelente → Bom** (77 → 68) e **LST Neutro → Excelente** (50 → 75). Sem queda forte (aviso apagado). BTC/SOL 91 Excelente · ETH 73 Bom · Venda Evitar · Pools Evitar (31) · looping ETH 71 Bom (espaço US$ 849 → 1.085, HF 7,17 → 8,32) · Kamino Evitar. F&G 9 → 6. Alertas: **resolvido** CoinGecko negativo (−US$ 100 → +US$ 1,53); VaR 30d −49% → −46%; alerta "aporte há 9 dias" era falso (corrigido hoje). Dados no horário.
- 05/12/2026 — **queda forte de ~19% em 24h** (BTC 51,8 → 41,6 mil). **Pools Bom → Evitar** (compra escalonada SOL 63 → 31: vol de 30d explodiu, queda sem perder força). **LST Excelente → Neutro** (75 → 50: ganho anual caiu para US$ 24 e o LST melhor tem TVL 0,1 bi). SOL 100 → 91 / BTC 91 / HYPE 77 Excelente · ETH 82 → 73 (Bom) · Venda Evitar · looping ETH 71 Bom (GHO 6,07% → 7,46%) · Kamino Evitar (1,58σ → 1,17σ). F&G 6 → 9. Alertas: CoinGecko virou −US$ 100 (era +238); VaR 30d −44% → −49%; aviso de queda aceso. Dados no horário.
- 04/12/2026 — **Pools Evitar → Bom** (compra escalonada SOL/USDC 31 → 63: vol de 30d voltou a ≤ 1,15× a de 90d e a queda do SOL perdeu força; falta stable e a taxa ainda não paga o LVR). F&G 12 → 6. SOL 91 → 100 / BTC 91 / HYPE 77 Excelente · ETH 73 → 82 (segue Bom, 68% do risco) · Venda Evitar · looping ETH 71 Bom · Kamino Evitar (1,49σ → 1,58σ) · LST Excelente 75. Alertas: **novo** CoinGecko com US$ 238,78 a lançar (era US$ 0,38); demais iguais. Dados no horário (agendador externo, 08:02 UTC).
- 03/12/2026 — **Pools Neutro → Evitar** (compra escalonada 50 → 31: vol de 30d explodiu acima de 1,15× a de 90d, queda sem perder força, LVR > taxa, sem stable). Queda forte: BTC −12% em 24h (US$ 52,8 mil). SOL 77 → 91 e BTC 100 → 91 (Excelente) · HYPE 77 Excelente · ETH 82 → 73 (segue Bom) · Venda Evitar · looping ETH 71 Bom · Kamino Evitar (1,70σ → 1,49σ) · LST Excelente 75. Alertas: os mesmos; Kamino piorou (repagar US$ 150 para voltar a 2σ); VaR95 30d −45%. Dados da Action não chegaram até 11:13 UTC → regerados à mão.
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
- [x] **Gráficos com as compras no lugar do TradingView** — 03/12/2026, pedido do Lucas. Velas ETH/BTC/SOL em
  diário/semanal/mensal com as compras marcadas (seta verde; mouse mostra data, preço e US$) e linha do preço médio
  das compras. `compras.js` (180 compras — ETH 109, BTC 19, SOL 52: CoinGecko até 09/09, bloco de notas de 2021, data.js depois) +
  `lib/barolo-buychart.js` (lightweight-charts 4.2.3, Apache 2.0). Velas e vela atual ao vivo pela Binance (REST +
  websocket); se a Binance falhar, Coinbase (diário agregado + preço a cada 15 s). Testes: `tests/buychart.test.js`.
  O MESMO gráfico está no portfolio (aba Ativos → "Onde Você Comprou", desde 03/12/2026).
  ⚡ **Compra nova = `node scripts/add-compra.js ...`** (o `/prints` faz junto com o data.js). Conferência
  da lista: soma de US$ ≈ `invested` do data.js no BTC (699,73 × 699,57) e no SOL (2.791 × 2.790,56); no ETH a
  diferença é custo migrado de pool, não compra. ETH 16/05/2022 entra como está no CoinGecko (decisão do Lucas, 03/12/2026), mesmo com o preço fora do ETH do dia; ETH 18/12/2025 corrigido para 0,0034 @ US$ 2.780,50 (vírgula deslocada no CoinGecko). Médio do ETH ~US$ 1.948.
- [ ] **AAVE sem leitura no relatório e histórico de vereditos parado desde 17/12** (achado 22/12/2026) — em 17/12 (`c206c43`)
  a chave da Alchemy saiu do código e virou marcador, trocado só na publicação. O `mesa-report.js`, aqui e na `mesa.yml`,
  usa o marcador e recebe 401 "Must be authenticated!"; sem AAVE, o `--history` não grava. Proposta: `mesa-report.js`
  aceitar a chave por variável de ambiente e a `mesa.yml` passar o secret que já existe; aqui, chave em variável local
  (nunca no git). *(mexe com segredo → precisa do OK do Lucas)*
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
- [x] [auto] **Notificação** — ✅ já está no prompt da tarefa agendada (PushNotification só quando muda faixa / alerta crítico / dado falha).
- [x] **Aviso de queda forte** — ✅ 03/12/2026 (pedido do Lucas): destaque logo abaixo da faixa do topo quando BTC, ETH,
  SOL ou HYPE caem ≥ 8% em 24h (`CRASH_PCT` em `mesa.html`, `renderCrash`). Mostra as quedas, onde SOL/ETH liquidam e
  4 cartões pelas regras dele: aporte (comprar o medo com capital próprio), looping por protocolo (pode/ainda não, pelo
  piso da liquidez), pools (esperar 24h, não ampliar perdedora) e cabeça (1 trade/dia). Some sozinho abaixo do limite.
  Limite de 8% é do Lucas — não mudar sem ele.
- [x] **Switch de teste do aviso de queda** — ✅ 03/12/2026: `mesa.html?simular=queda` mostra o aviso com cenário fixo
  (BTC −15, HYPE −14, SOL −13, ETH −11), rotulado "Simulação" e com link para sair; não mexe em preço nem posição.
  Feito em TDD (`tests/mesa-crash.test.js`, 8 cenários). Limites do Lucas travados em `tests/limites.test.js`.
- [x] **Dados no horário — conserto de verdade** — 03/12/2026: Lucas escolheu o agendador externo. Feito: `dados-diarios.yml`
  (orquestra onchain → networth → briefing → benchmark → mesa; os 5 perderam o cron próprio e viraram `workflow_call`;
  reserva com 2 crons e guarda). **Ligado em 03/12/2026:** job "Barolo dados diários" no cron-job.org (conta do Lucas),
  todo dia 05:00 America/Sao_Paulo, POST na API `dispatches` com token fine-grained só de Actions (expira em até 1 ano —
  renovar). Test run: HTTP 204 → run 47148679927, os 5 robôs verdes em 1,5 min, 5 commits de dados, Pages republicado.
  Se o dia amanhecer sem dados: ver o histórico do job no cron-job.org (401/403 = token vencido). Antes: as 4 tentativas de madrugada ajudam nos dias de
  atraso típico (7–10 h), mas a API do GitHub mostrou atrasos de 7 a 22 h em TODOS os robôs, e a comunidade (#201738)
  relata que mudar o minuto não resolve. Solução conhecida: um agendador externo chamando `workflow_dispatch`
  (precisa de um token com escopo só de Actions, criado por ele). Alternativa sem token: a rotina local regerar
  (já faz).
- [x] [auto] **Aviso de queda no relatório da rotina** — ✅ 05/12/2026: `mesa-report.js` traz o campo `queda` (mesmo `crashDrops()` da página) e a linha "QUEDA FORTE" no texto; teste 10 em `tests/mesa-crash.test.js`.
- [x] [auto] **Alerta de aporte não reconhecia os aportes novos** — ✅ 07/12/2026: `lastDca()` só aceitava nota com "DCA"; os aportes de 03–05/12 vêm como "APORTE …" e o alerta dizia "há 9 dias". Agora aceita "DCA" ou "APORTE" e ignora "recebido" (pagamento de trabalho). Teste em `tests/mesa.test.js`. ⚠️ O comando de cobrança no CLAUDE.md (rotina 2) tem o mesmo filtro "DCA" — fora da Mesa, fica para o /corrigir.
- [ ] **Zona de tolerância nos vereditos** (proposta 08/12/2026) — LST, HYPE e pools trocam de faixa por US$ 1 ou 1 p.p.
  (ex.: LST com ganho de exatamente US$ 30 contra o corte "> US$ 30"). Ideia: só mudar de faixa se passar do corte por uma
  margem, ou se ficar 2 dias do outro lado. *(muda regra de veredito → precisa do OK do Lucas)*
- [x] [auto] **`mesa-report.js` travar sem rede** — ✅ 10/12/2026: prazo por chamada (`MESA_NET_TIMEOUT_MS`, padrão 60 s) e, sem preço NOVO de BTC/ETH/SOL (só último conhecido), sai com código 2 e "sem rede — leitura não feita" em vez de travar ou ler com preço de ontem. Teste `tests/mesa-report-offline.test.js` (fetch que nunca responde e fetch que falha na hora). A Action já tem `continue-on-error` no passo. Item original: (achado 09/12/2026) — sem internet o script fica pendurado (fetch sem prazo em AAVE/Kamino/HYPE). Pôr prazo por chamada e, sem preço, sair com mensagem clara ("sem rede — leitura não feita") em vez de travar. Conferir com rede antes de dar como feito.
- [ ] **Funding e open interest** (velo/coinglass) como critério da venda fracionada e do looping — testar fonte no runner antes.
- [x] [auto] Testes do motor de sugestões — ✅ 03/12/2026: `tests/mesa.test.js` (notas de corte, veto, teto de concentração, euforia veta, looping liberado em acumulação, piso pela liquidez). Sem rede; não fixa números do dia.
- [x] **Dados no horário** — ✅ 03/12/2026 (pedido do Lucas): causa = o GitHub atrasa o cron (medido 24/11–03/12: as
  Actions de dados rodaram 2,5 a 22 h depois do horário). `mesa.yml` agora tem 4 horários de madrugada e só regrava se
  o arquivo tiver mais de 5 h; o alerta de "dados velhos" da Mesa caiu de 48 h para 30 h; a rotina avisa quando a
  Action atrasar 2 dias seguidos (passo 2). Conferir nas próximas rotinas se o "regerado à mão" some.
  ⚠️ `onchain`, `networth`, `briefing` e `benchmark` têm o mesmo atraso e seguem com 1 horário só — se a Mesa mostrar
  patrimônio/briefing de ontem, repetir a mesma receita neles.

## Histórico da rotina
- 26/12/2026 — dados no horário; `npm test` 222/222; sem item `[auto]` aberto → nada implementado (mesa.html tem alterações de outra sessão); sem mudança de faixa (sem notificação: a falha da AAVE já é conhecida); reproposto o conserto da leitura da AAVE.
- 25/12/2026 — rodou às 12h; dados no horário; `npm test` 222/222; sem item `[auto]` aberto → nada implementado (mesa.html tem alterações de outra sessão); Pools e HYPE mudaram de faixa (notificação enviada); reproposto o conserto da leitura da AAVE.
- 23/12/2026 — rodou às 16h; dados no horário; `npm test` 222/222; sem item `[auto]` aberto → nada implementado (mesa.html tem alterações de outra sessão); LST mudou de faixa (notificação enviada); reproposto o conserto da leitura da AAVE.
- 22/12/2026 — dados no horário; `npm test` 222/222; sem item `[auto]` aberto → nada implementado; achada a causa da AAVE sem leitura (chave virou marcador em 17/12) e proposto o conserto; Pools e LST mudaram de faixa (notificação enviada).
- 21/12/2026 — dados no horário; `npm test` 222/222 verde; sem item `[auto]` aberto → nada implementado (mesa.html tem alterações de outra sessão); Pools mudou de faixa (notificação enviada); repropostos backtest e zona de tolerância.
- 19/12/2026 — dados no horário; `npm test` vermelho (cardano.json com "pool1…", robô do Cardano) → registrado em bugs.md e melhoria pulada; liquidez sem leitura (FRED); sem mudança de faixa; notificação enviada (dado/teste falhou).
- 18/12/2026 — dados no horário; sem item `[auto]` aberto → nada implementado (mesa.html também tinha alterações de outra sessão); sem mudança de faixa (sem notificação); repropostos backtest e zona de tolerância.
- 17/12/2026 — dados no horário; sem item `[auto]` aberto → nada implementado; sem mudança de faixa na frente (sem notificação); repropostos backtest e zona de tolerância.
- 16/12/2026 — dados no horário; sem item `[auto]` aberto → nada implementado; sem mudança de faixa (sem notificação); repropostos backtest e zona de tolerância.
- 15/12/2026 — dados no horário; sem item `[auto]` aberto → nada implementado; sem mudança de faixa (sem notificação); repropostos backtest e zona de tolerância.
- 14/12/2026 — dados no horário; sem item `[auto]` aberto → nada implementado; sem mudança de faixa (sem notificação); repropostos backtest e zona de tolerância.
- 12/12/2026 — dados no horário; sem item `[auto]` aberto → nada implementado; HYPE mudou de faixa (notificação enviada); repropostos backtest e zona de tolerância.
- 11/12/2026 — dados no horário; sem item `[auto]` aberto → nada implementado; repropostos backtest das compras e zona de tolerância.
- 10/12/2026 — dados no horário; melhoria: `mesa-report.js` com prazo de rede e saída "sem rede" (código 2) + teste; LST voltou a Excelente (fronteira).
- 09/12/2026 — sem internet na máquina → sem pull/leitura/push; caderno commitado só localmente; proposto timeout no `mesa-report.js`.
- 08/12/2026 — dados no horário; sem item `[auto]` aberto → nada implementado; propostos o backtest e uma "zona de tolerância" contra vereditos que piscam na fronteira.
- 07/12/2026 — dados no horário; melhoria: alerta de aporte reconhece notas "APORTE" (era falso alarme de 9 dias) + teste.
- 05/12/2026 — dados no horário; melhoria: aviso de queda forte dentro do relatório da rotina (`mesa-report.js` + teste).
- 04/12/2026 — dados no horário (agendador externo funcionou no 1º dia); sem item `[auto]` aberto no Backlog → nada implementado, backtest proposto.
- 03/12/2026 — Action sem rodar até 11:13 UTC → regerado à mão; melhoria: testes do motor de sugestões (`tests/mesa.test.js`).
- 02/12/2026 — dados no horário; melhoria: CAGR da tendência da carteira (TWR). Preview recusado nesta execução → conferido por Node + testes.
- 28/11/2026 — Actions da manhã sem rodar até 12:36 UTC → regerado à mão; melhoria: CAGR da tendência em janela longa (~4 anos).
- 27/11/2026 — Action da Mesa sem rodar até 13:50 UTC (2º dia seguido) → regerado à mão; melhoria: CAGR da tendência.
- 26/11/2026 — `quant.json` renomeado para **`mesa-dados.json`**: bloqueadores de anúncio (Brave Shields/uBlock, regra do Quantcast "quant.js") bloqueavam o arquivo no navegador do Lucas e a Mesa ficava sem Compra/Venda/Pools/Quant. Não voltar ao nome com "quant".
- 26/11/2026 — 1ª rotina diária: dados regerados (Action ainda não tinha rodado), sem mudança de veredito; melhoria: histórico dos vereditos.
- 26/11/2026 — regra de liquidez × piso do HF aprovada e ligada (hoje: neutra 2/5 → HF 3 / 2σ; AAVE com ~US$ 1.206 de espaço).
- 25/11/2026 — caderno criado; tarefa agendada "Mesa diária" (08:10).
