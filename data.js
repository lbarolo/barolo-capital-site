/* ════════════════════════════════════════════════════════════════════
   data.js — FONTE ÚNICA DE DADOS DE POSIÇÃO (Barolo Capital)
   ════════════════════════════════════════════════════════════════════
   Editar SÓ AQUI na atualização mensal de posições. As páginas HTML leem
   de window.BAROLO_DATA e usam os valores hardcoded como fallback (se este
   arquivo falhar ao carregar, nada quebra).

   Carregado via <script src="data.js"></script> ANTES do script principal
   de cada página. Usa <script> (não fetch) de propósito: fetch de arquivo
   local é bloqueado por CORS em file://; <script> funciona em file:// e https.

   IMPORTANTE (metodologia): as quantidades de holdings JÁ INCLUEM o colateral
   depositado na AAVE/Kamino (Lucas não separa carteira vs DeFi no CoinGecko).
   Portanto Patrimônio = total holdings − dívida. O bloco `defi` abaixo é uma
   VIEW do lending (não posições aditivas) — NUNCA somar ao total de holdings.

   Baseline: 26/06/2026 (prints CoinGecko + AAVE V4 + Kamino)
   + compra BTC 01/07/2026 (0.00164555 BTC @ $58.272,31 = $95,89)
   + defi.aave/defi.kamino atualizados 03/07/2026 (prints AAVE + Kamino)
   + AAVE: +300 USDT supply de volta (deposit 04/07/2026, APY 3.21%)
   + Kamino: +0.66 SOL supply (compra da semana anterior, deposit 04/07/2026
     12:02 · $53,92) + AAVE/Kamino refresh completo via print 04/07/2026
   + Kamino: +0.236808947 SOL supply (deposit 15/07/2026 00:17 UTC · $18,38)
   + SOL reconciliado com o CoinGecko em 15/07/2026: +0.84026 SOL lançados como
     transferência de entrada (custo $0) = juros acumulados da Kamino que o
     CoinGecko não vinha acompanhando. Total agora 24.390234 SOL, batendo com o
     supply da Kamino (24.39) — ou seja, todo o SOL está depositado como colateral.
     `invested` inalterado de propósito: juro é renda, não aporte.
     NÃO É ERRO o total bater exatamente com o supply da Kamino: os ~0.04996 SOL
     de gas na carteira (≈$3,88 · 0,05% do patrimônio) ficam fora da contabilidade
     por decisão do Lucas (15/07/2026). Não "reconciliar" isso.
   + USDS reconciliado em 15/07/2026 (mesma lógica do SOL): 300 → 320.47 =
     303.03 de supply na Kamino + 17.44 na carteira. Os +20.47 são rendimento
     (custo zero), então `invested` fica em 300 — o USDS passa a exibir P&L
     +$20,47 / ROI +6,8%, o que é correto: é yield, não desvio de peg.
   + Refresh completo 31/07/2026 (prints CoinGecko + AAVE V4 + Kamino + Revert):
     AAVE WETH 2.16 @1.74% / USDT 1600 @2.28% · borrow 758.80 USDC @3.97%;
     Kamino SOL 24.44 @4.95% / USDS 303.60 @4.27% · borrow 821.66 USDC @5.56% ·
     LTV 39.13% · juros ganhos +$150.03; USDS holding 320.47→317.44;
     Pool WETH/USDG (Robinhood, NFT 116561, 17 dias): pooled $343.23, fees
     $10.85 (uncollected), PnL +$15.13, IL $4.31, APR 96.01% / fee APR 68.86%,
     in-range (market $1.877,01), 0.167 WETH + 29.79 USDG.
   + Compra SOL 05/08/2026 16:18 (+0.374988 SOL @ $76,01 = $28,50) — total
     24.765222 SOL, bate exato com CoinGecko/Kamino supply. Refresh completo
     07/08/2026 (prints CoinGecko + AAVE V4 + Kamino + Uniswap):
     AAVE WETH 2.16 @1.79% / USDT 1600 @2.65% · borrow 759.46 USDC @4.00% ·
     Collateral $4.705 (print direto) → HF≈6,20; Kamino SOL 24.46 @4.49% /
     USDS 303.83 @4.00% · borrow 822.62 USDC @5.94% · LTV 38.95% · Liq.LTV
     77.16% · juros ganhos +$151.56; Pool WETH/USDG (Robinhood, 24 dias):
     pooled $351.18 (0.132 WETH + 96.01 USDG), fees $12.85 (uncollected),
     in-range (market $1.932,34, range $1.852,38–$2.166,83).
   + Fechamento + reabertura da pool 07/08/2026: Lucas removeu a liquidez
     (posição fechava com $349,15 pooled + $13,04 fees = ~$362,19 realizado)
     tentando migrar pra outra pool v4, mas não conseguiu abrir a nova — voltou
     e reabriu a MESMA pool v3 WETH/USDG (Robinhood, mesmo range). Nova posição
     $364,28 = 0,150 WETH ($287,73) + 76,55 USDG ($76,55), fees ~$0 (recém
     aberta). Capital/openDate resetados; ciclo anterior fechado no histórico
     (pools.html POOLS + relatorio.html POOLS_DATA) com fees $13,04.
   + Refresh 21/08/2026 (prints AAVE V4 + Kamino, via check-in de mercado):
     AAVE WETH 2.16 @1.60% / USDT 1.600 @2.88% · borrow 760.78 USDC @4.20% ·
     Collateral $5.516,00 → HF≈7,25 (Collateral/Borrow — desta vez confere com
     o fetch ao vivo do briefing.json de 7,26, ao contrário do caso de
     18/08/2026); Kamino SOL 24.51 @4.61% / USDS 304.29 @2.89% · borrow 824.58
     USDC @6.34% · LTV 32.77% · Liq.LTV 76.81% · juros ganhos (lifetime Kamino)
     +$155.61.
   + Pool WETH/USDG saiu do range pelo TOPO em 20/08/2026 (rali forte de ETH,
     mercado > rangeMax $2.166,83) → posição virou 100% USDG. Coleta de fees +
     rotação do ETH velho (já contabilizado como renda no fechamento anterior)
     + reaporte mono-ativo de USDG na mesma posição — sequência completa e
     validada contra print da Uniswap já documentada nos comentários dentro de
     `defi.uniswapV3` (ver bloco "20/08/2026" ali). Não duplicar aqui.
   + 21/08/2026: REGRA DE CONTABILIDADE CONFIRMADA PELO LUCAS — taxas recebidas
     em ETH NÃO são lançadas no CoinGecko. Portanto, ao vender fee em ETH, NÃO
     subtrair de `holdings`: a qty vem do print do CoinGecko e só muda quando o
     print muda. A subtração de 0,0080 ETH feita em 20/08 foi revertida
     (2,36832741 → 2,37632741). Detalhe e evidências no bloco (f) de
     `defi.uniswapV3`.
   + 27/08/2026 (prints Kamino): repay parcial de 63,348964 USDC direto da
     wallet + supply de 0,371763411 SOL na MESMA obrigação (SOL/BTC Market).
     Estado final: SOL 24,90 @5,68% · USDS 304,44 @3,11% · borrow 762,26 USDC
     @5,79% · LTV 25,22%. Dívida total 1.585,51 → 1.523,19.
     `principals.kamino` ATUALIZADO junto (regra de manutenção): SOL
     23,274227 → 23,645990 e USDC 754,183048 → 690,834084 — sem isso o
     depósito novo apareceria como rendimento e o repay inflaria os "juros
     pagos" (bug real de 14/08/2026).
     ORIGEM DOS 63,348964 USDC do repay (extrato Phantom, confere exato):
       · 17,25042 USDC — troca de 17,44514 USDS da carteira
       · 46,09855 USDC — PAGAMENTO EXTERNO recebido (de FvUL…NYds)
     USDS holding 317,44 → 299,99 (−17,44514 da troca, já retirado do
     CoinGecko pelo Lucas). ⚠️ DUAS PENDÊNCIAS abertas por esta operação:
       (a) o holding de USDS (299,99) ficou ABAIXO do supply da Kamino
           (304,44). Como holdings incluem colateral, o piso correto seria
           304,44 — faltam ~4,45 USDS de yield acumulado nunca lançado
           (mesmo padrão do SOL/USDS reconciliado em 15/07). Patrimônio
           subestimado em ~$4,45 até a próxima reconciliação.
       (b) os 46,09855 USDC do pagamento externo são APORTE NOVO, não retorno
           do portfólio: entraram de fora e foram direto abater dívida, sem
           passar por `holdings`. O patrimônio sobe $46,10 corretamente, MAS o
           capital aportado precisa subir os mesmos $46,10 — senão o ROI e o
           TWR creditam ao gestor um dinheiro que veio de fora. Falta lançar em
           `wealthCurve.invested` (portfolio_analytics.html) no fechamento do
           mês. Mesma natureza dos 285,40 USDT da pendência de 22/08.
   + FECHAMENTO MENSAL AGOSTO/2026 (01/09/2026 — prints CoinGecko + AAVE V4 +
     Kamino; SEM print da Uniswap/Revert):
     · CoinGecko total $10.819,68 (+27,6% de ganho acumulado no book do CG).
       Mudaram só DUAS quantidades: USDT 1.789,524 → 2.198,08879 (+408,56) e
       POL 218,07 → 190,13 (−27,94, vale ~$2,50 — o custo do CG segue $143,88,
       logo é ajuste de contagem, não venda; `invested` não muda).
     · AAVE V4: WETH 2,1629 → 2,2248 @2,27% · USDT 1.604,84 → 2.012,82 @3,27%
       · borrow 761,99 USDC @1,88% (era 4,92% — despencou) · Collateral $6.031
       · Borrowing Power $5.268,67 ⇒ HF 7,91 = 6.031/762.
       DOIS DEPÓSITOS NOVOS no mês (por isso `principals` subiu junto — sem
       isso o aporte apareceria como "juros ganhos", o bug de 14/08):
         WETH +0,0604 (2,2248 supply − 0,01444 earnings = 2,2104 de principal).
           A carteira esvaziou (<0,01 ETH / $6,67): o ETH foi da wallet pra AAVE,
           por isso o holding do CoinGecko NÃO muda (holdings já incluem colateral).
         USDT +406,27 (2.012,82 − 18,90 earnings = 1.993,92 de principal).
       ⚠️ O supply do aWETH é DERIVADO, o card arredonda: "2,22 ETH" ⇒ [2,215;2,225]
         e "$5,37 mil" ⇒ [2,2227;2,2268]. A interseção é [2,2227;2,2250] — daí o
         2,2248. (A conta pelo CoinGecko daria 2,2261, fora da interseção; ±$3.)
       ⚠️ O supply do USDT também é derivado — o card diz "2,01 mil". Duas fontes
         independentes batem: CoinGecko 2.198,08879 − corretora 185 − carteira
         0,269 = 2.012,82 ✔ (e isso confirma que os 185 da corretora seguem FORA
         da AAVE — se tivessem entrado, o card mostraria "2,20 mil").
     · Kamino: SOL 24,90 → 24,92 @4,63% · USDS 304,44 → 304,59 @3,41% · borrow
       762,26 → 762,97 USDC @5,34% · LTV 25,22% → 27,39% (subiu pela QUEDA do
       SOL para $99,64, não por dívida nova) · Liq.LTV 76,64% · Net APY 4,17% ·
       juros ganhos (lifetime) +$160,51. Sem depósito/saque ⇒ `principals.kamino`
       inalterado (juros retidos hoje: +1,274 SOL · +4,20 USDS · −72,14 USDC pagos).
     · ORIGEM DOS ~406 USDT: **é a pool fechada**, não aporte novo (corrigido em
       01/09/2026 pelo Lucas, confirmado no Diário DeFi do Notion). Ele encerrou
       o ciclo WETH/USDG de 26/08 (~$410, 100% USDG, sem taxa nenhuma), converteu
       para USDT e depositou na AAVE. Ver o bloco `defi.uniswapV3` para o detalhe
       e as duas conferências que fecham. Consequências no lançamento:
         · o custo VIAJA com o dinheiro: ETH 4.880,53 → 4.474,26 e USDT 1.772,92
           → 2.179,19. Total investido inalterado (10.642,50) — foi troca, não
           dinheiro novo. Sem isso o USDT exibiria +$425 de lucro fantasma.
         · `wealthCurve.invested` de 08/26 sobe só $360 (DCA de SOL 28,50 + os
           285,40 de 22/08 + os 46,10 do pagamento externo), NÃO $766.
       ✅ RESOLVIDO em 01/09/2026 — os 285,40 USDT de 22/08 SÃO aporte novo
       mesmo ("foi aporte, mas só um usdt mesmo, estou esperando lá para
       comprar", Lucas). É pó seco parado esperando ponto de entrada, não
       dinheiro que já estava no portfólio. Logo os $360 estão certos e o TWR
       de agosto (+26,4%) fica como está.
       ⚠️ Mas isso CONFIRMA a outra pendência: se entrou dinheiro de fora,
       falta o custo em BRL na planilha Custo_BRL (aba Fiscal) — ver abaixo.
     · Pool: FECHADA ~28/08 sem gerar taxa. LP = $0 (não somar: o dinheiro dela
       já está dentro do CoinGecko como USDT na AAVE).
     · Patrimônio líquido = 10.819,68 + 0 (LP) − 1.524,96 (dívida) = $9.294,72.
     · PENDÊNCIA (a) de 27/08 CONTINUA: holding de USDS (300) segue ABAIXO do
       supply da Kamino (304,59) — faltam ~4,59 USDS de yield nunca lançados no
       CoinGecko. Patrimônio subestimado nesse valor.
     · PENDÊNCIA (b) de 27/08 RESOLVIDA: os 46,09855 USDC do pagamento externo
       entraram em wealthCurve.invested no ponto 08/26 (junto com os 285,40 USDT
       reconhecidos em 22/08, os 406,27 acima e o DCA de SOL de 05/08).
   ════════════════════════════════════════════════════════════════════ */
window.BAROLO_DATA = {
  asOf: '2026-12-25',
  brlRate: 5.78,   // R$ por US$ em 16/12/2026. Só reserva: Mesa e dashboard buscam o câmbio ao vivo

  // Holdings (CoinGecko — já inclui colateral DeFi). qty + custo de aquisição (invested em USD).
  holdings: [
    // BTC 0,00434195 -> 0,00494132 e invested 270,47 -> 320,45 (29/09/2026): 2 ordens limite executadas em 28/09 na OKX
    // (+0,00023934 @ US$ 83.521,35 = 19,99 e +0,00036003 @ US$ 83.298,61 = 29,99) pagas com os 50 USDT que estavam
    // parados la — ROTACAO, nao aporte (o custo migra do USDT). Confere com o print do CoinGecko (custo total 320,45).
    { ticker:'BTC',   cgId:'bitcoin',                  qty:0.01286083, invested:821.92 },   // ⚡ +0,000347 qty e +17,23 invested (25/12/2026, 14:26:15): APORTE DE SEXTA, feito no NATAL. Ordem BTC/USDT @ US$ 49.469,9 (limite em 49.461), bruto 0,00034839 - taxa 0,00000139 BTC (0,399%) = liquido 0,000347. Custo 0,00034839 x 49.469,9 = 17,234818 USDT - consumiu quase todo o aporte (sobraram 0,0003). ROTACAO nesta perna; o dinheiro novo entrou as 14:25. 🔹 O FUNDO FICOU PARA TRAS: US$ 49.470 e +8,2% sobre os 45.709 de 18/12, o menor preco ja pago. Ainda assim o medio CAI de US$ 64.304 para **US$ 63.909** - quinta queda seguida -, porque 49,5 mil segue bem abaixo dele. ⚡ +0,00038335 qty e +17,54 invested (18/12/2026, 13:48:09): APORTE SEMANAL DA SEXTA. Ordem BTC/USDT @ US$ 45.709, bruto 0,00038373 - taxa 0,00000038 BTC (0,099%) = liquido 0,00038335. Custo 0,00038373 x 45.709 = 17,539915 USDT. ROTACAO nesta perna - o dinheiro novo entrou em `contributions` as 13:46 quando o fiat virou USDT. 🔹 NOVO MINIMO: US$ 45.709 e o menor preco de BTC ja pago (22 compras no `compras.js`), -2,1% contra os 46.666 de 11/12 e -25,5% contra os 61.321 de 27/11. Preco medio desce de US$ 64.890 para **US$ 64.304**, terceira queda seguida.    // ⚡ (11/12/2026, 16:48) ROTACAO BTC -> WBTC: vendeu 0,01137613 BTC na OKX @ US$ 46.713,3 = 530,96 USDT (taxa 0,53), sacou 530,75 USDT para a carteira EVM e trocou no 1inch por WBTC (~US$ 46.557). OKX ZERADA (so restam tokens BABY, irrelevantes - palavras dele). BTC total agora = 0,01213048 WBTC na carteira AAVE (walletBalance lido no MCP da Aave). -0,00002389 vs antes = taxas + spread. invested 786,95 + 0,20 do USDT que foi junto = 787,15 (rotacao, nao aporte). WBTC ainda NAO esta em colateral.    // ⚡ +0,00037094 qty e +17,38 invested (11/12/2026, 16:35:54): APORTE SEMANAL DA SEXTA, como sempre. Ordem BTC/USDT @ US$ 46.666,1, bruto 0,00037242 - taxa 0,00000148 BTC (0,397%) = liquido 0,00037094. Custo 0,00037242 x 46.666,1 = 17,379389 USDT. ROTACAO nesta perna - o dinheiro novo entrou em `contributions` as 16:34 quando o fiat virou USDT. 🔹 US$ 46.666 e o menor preco de compra registrado aqui: -4,6% contra os 48.940 de 04/12 e -23,9% contra os 61.321 de 27/11. Tambem abaixo dos 47.854 do domingo 07/12 - o repique do fim de semana ja foi devolvido. Preco medio desce de US$ 65.309 para **US$ 64.746**, segunda queda seguida do medio.    // ⚡ +0,00107228 qty e +52,53 invested (04/12/2026, 15:59:28): SEGUNDO aporte do dia (R$ 600), dividido quase ao meio entre BTC a mercado e uma ORDEM LIMITE DE SOL ainda em aberto. Ordem BTC/USDT @ US$ 48.940, bruto 0,00107335 - taxa 0,00000107 BTC (0,100%) = liquido 0,00107228. Custo 0,00107335 x 48.940 = 52,529749 USDT. ROTACAO nesta perna. 🔹 COMPROU DUAS VEZES NO MESMO DIA e a segunda saiu 6,01% mais barata: US$ 48.940 as 15:59 contra 52.071,9 as 09:52. Contra 61.321 em 27/11 sao -20,2% em uma semana. O preco medio cai de US$ 66.944 para **US$ 65.309** - a primeira queda relevante do medio em meses.    // ⚡ +0,00033420 qty e +17,47 invested (04/12/2026, 09:52:24): APORTE SEMANAL DA SEXTA. Ordem BTC/USDT @ US$ 52.071,9, bruto 0,00033554 - taxa 0,00000134 BTC (0,399%) = liquido 0,00033420. Custo 0,00033554 x 52.071,9 = 17,472205 USDT. ROTACAO nesta perna. 🔹 Segundo dia seguido de compra: US$ 52.072 hoje contra 52.100 ontem (-0,05%) e 61.321 em 27/11 (-15,1%). Preco medio sobe para US$ 66.944. 🔹 A taxa de 0,4% no trade nao e novidade nem mudanca de politica: ja apareceu em 13/11 e 23/10, enquanto 27/11 e 03/12 sairam a 0,1%. Oscila entre as duas, sem padrao de tamanho (08/11 foi US$ 17,89 a 0,1% e 13/11 US$ 17,47 a 0,4%).    // ⚡ +0,00118979 qty e +62,05 invested (03/12/2026, 09:25:22): a outra metade do segundo aporte do dia. Ordem BTC/USDT @ US$ 52.100, bruto 0,00119098 - taxa 0,00000119 BTC (0,1%) = liquido 0,00118979. Custo 0,00119098 x 52.100 = 62,050058 USDT. ROTACAO nesta perna. 🔹 US$ 52.100 contra 61.321 em 27/11: -15,0% em seis dias, no dia de -14,5% em 24h.    // ⚡ +0,00058577 qty e +35,96 invested (27/11/2026, 11:26:31): o APORTE DAS DUAS SEXTAS virou BTC no mesmo dia. Ordem BTC/USDT @ US$ 61.321, bruto 0,00058635 - taxa 0,00000058 BTC (0,099%) = liquido 0,00058577. Custo 0,00058635 x 61.321 = 35,955568 USDT. ROTACAO nesta perna - o dinheiro novo entrou em `contributions` quando o fiat virou USDT; contar aqui de novo seria dupla contagem. 🔹 Comprou a 61.321 contra 69.036 em 13/11: -11,2% em duas semanas - foi por isso que ele segurou as duas sextas ("dolar baixou um pouco consegui comprar mais barato"). ⚠️ No CoinGecko ele lanca a qty BRUTA (0,00058635), por isso ela vai em `cgPendingBuys.qtyCg` enquanto o holding recebe a liquida.   // ⚡ +0,00076323 qty e +50 invested (15/11/2026, 08:33): 50 GHO -> **WBTC** @ US$ 65.511,05 na Velora (tx 0xf90d7885), pago com o borrow do dia. 🔹 **DECISAO DELE (15/11/2026): o WBTC fica SOMADO AQUI, nao como holding separado** — ele escolheu ver um numero so de bitcoin. ⚠️ O QUE ISSO IMPLICA, PARA NAO CONFUNDIR NUMA AUDITORIA: esta qty e a soma de DOIS ativos em lugares diferentes — **0,00783816 BTC nativo na OKX** + **0,00076323 WBTC (ERC-20) na carteira EVM**. Quem conferir o saldo on-chain nao vai achar 0,00860139 em lugar nenhum. O WBTC traz risco de CUSTODIA da BitGo em cima do risco do bitcoin, e a KB dele (secao 12) chama a ponte de 'elo mais fraco da cascata de re-hipotecacao' — somado aqui, esse risco deixa de ter indicador proprio. Se algum dia o WBTC desancorar, este holding vai estar superavaliado em ate 0,00076323 x desconto, e o site NAO vai avisar (o preco usado e o do `bitcoin`). Monitorar manualmente: em 15/11 o WBTC negociava a -0,009% do BTC, ou seja, em paridade. ✅ Comprado em paridade tambem: 65.511 contra 65.444 de spot do BTC (+0,10%). Custo US$ 50 porque foi pago com GHO emprestado — divida vira passivo, nao custo negativo, e NAO entra em `contributions`.  // ⚡ +0,00025206 qty e +17,47 invested (13/11/2026, 16:33:27): o APORTE SEMANAL virou BTC no mesmo dia. Ordem BTC/USDT @ US$ 69.036,20, bruto 0,00025307 - taxa 0,00000101 BTC (0,4%) = liquido 0,00025206. Custo 0,00025307 x 69.036,20 = 17,4710 USDT, que consumiu os 17,4703 convertidos de manha mais 0,0007 do caixa (arredondamento). ROTACAO nesta perna — o dinheiro novo ja entrou em `contributions` quando o fiat virou USDT; contar aqui de novo seria dupla contagem. 🔹 Comprou a 69.036 contra 74.906 em 08/11: -7,8% em cinco dias. ⚠️ No CoinGecko ele lanca 0,00025307 (BRUTO, sem a taxa): o espelho fica 0,00784249 contra 0,00783816 do site — a diferenca de 0,00000433 e a soma das taxas das compras recentes, estrutural, nao se lanca.  // +0,00023856 qty e +17,86 invested (08/11/2026, 18:54:39): compra de 0,00023879 BTC @ US$ 74.906 na OKX, taxa 0,00000023 BTC (0,1%) -> liquido 0,00023856. ROTACAO — a ORDEM LIMITE deixada na sexta 06/11 pegou no alvo no domingo; paga com os 17,89 USDT daquele aporte, que ja entrou em `contributions`, contar aqui de novo seria dupla contagem. Comprou ~3% mais barato que a semana anterior (74.906 contra 77.244 em 30/10) — era exatamente o motivo de deixar ordem em aberto em vez de comprar a mercado. Ele lanca no CoinGecko (compra do BTC + saida dos 17,86 USDT); ate la o `cgMirror` fica defasado.  // +0,00023548 qty e +18,19 invested (30/10/2026, 14:26:01): compra de 0,00023571 BTC @ US$ 77.244 na OKX, taxa 0,00000023 BTC (0,1%) -> liquido 0,00023548. ROTACAO — paga com os 18,21 USDT do aporte de 7 minutos antes; o aporte ja entrou em `contributions`, contar aqui de novo seria dupla contagem.  // +0,00061824 qty e +49,26 invested (24/10/2026, 12:09:57): compra de 0,00061885 BTC @ US$ 79.705 na OKX, taxa 0,00000061 BTC (0,1%) -> liquido 0,00061824. ROTACAO, nao aporte — paga com o caixa de USDT que ja estava na corretora (49,32 parados desde 16/10; a compra consumiu 49,26 e sobraram 0,06). NAO veio dos 200 sacados da AAVE: aqueles estao na rede Ethereum, reservados nas ordens limite da Uniswap criadas as 11:42-11:43, 27 minutos antes desta compra. O custo migra do USDT para o BTC e o TOTAL_INVESTED nao muda.  // +0,00023791 qty e +19,40 invested (16/10/2026, lancado em 23/10): compra de 0,00023814 BTC @ US$ 81.450 na OKX (16:34:29), taxa 0,00000023 BTC (0,1%) -> liquido 0,00023791. APORTE da sexta 16/10 feito DEPOIS do review daquele dia, por isso nao estava no site — achado em 23/10 pela divergencia do CoinGecko. A conta fecha dos dois lados: site 0,00649382 vs CoinGecko 0,00649607 = 0,00000225, que e EXATAMENTE a soma das taxas das 5 compras de 07-23/10 (CoinGecko bruto, site liquido); e vs OKX 0,00647885 = 0,00001497, a diferenca ja conhecida de 02/10 (taxas das 8 compras antigas).  // +0,00024074 qty e +19,68 invested (23/10/2026): compra de 0,0002417 BTC @ US$ 81.409,30 na OKX (16:07:05), taxa 0,00000096 BTC (0,4%) -> liquido 0,00024074. Feita 44 segundos depois de o aporte semanal de R$ 100,00 virar USDT e consumiu PRATICAMENTE TODO ele (0,0002417 x 81.409,30 = 19,6766 dos 19,67667291 USDT recebidos): o dinheiro e NOVO (ver contributions de 23/10), mas ESTA perna e rotacao — o aporte foi contado quando o fiat virou USDT. Lancado no CoinGecko por ele.  // +0,00011905 qty e +9,86 invested (09/10/2026): compra de 0,00011916 BTC @ US$ 82.781 na OKX (ordem 399...584, 13:53), taxa 0,00000011 BTC (0,09%) -> liquido 0,00011905. Comprada 4 minutos depois de o aporte semanal de R$ 50,00 virar USDT: o dinheiro e NOVO (ver contributions de 09/10), mas ESTA perna e rotacao — o aporte foi contado quando o fiat virou USDT, contar de novo aqui seria dupla contagem. Lancada no CoinGecko por ele.  // +0,00046978 qty e +38,88 invested (08/10/2026): compra de 0,00047025 BTC @ US$ 82.745 na OKX (ordem 398...384, 00:21), taxa 0,00000047 BTC (0,1%) -> liquido 0,00046978. Paga com USDT que ja estava na corretora: ROTACAO, nao aporte. Lancada no CoinGecko por ele.  // +0,00048502 qty e +40,49 invested (07/10/2026): compra de 0,0004855 BTC @ US$ 83.417 na OKX (ordem 398...408, 10:02), taxa 0,00000048 BTC (0,1%) -> liquido 0,00048502. Paga com USDT que ja estava na corretora: ROTACAO, nao aporte.  // invested 320,45->320,47 (02/10): o historico de ordens da OKX mostra que as 2 compras de 28/09 foram US$ 30,00 (16:38) + US$ 20,00 (16:33) = US$ 50,00, nao 49,98 — o CoinGecko tinha 29,99+19,99. Qty inalterada (0,00036003 + 0,00023934 brutos). Em 02/10 o CoinGecko estava com 0,00530135 porque a compra de 0,00036003 tinha sido lancada DUAS vezes (uma datada 28 Oct 2026, data futura); ele apagou a duplicata e acertou os centavos no mesmo dia — CoinGecko e site conferem (0,00494132 / US$ 320,47). NOTA: o saldo REAL na OKX e 0,00492638 (print 02/10) — 0,00001494 a menos (~US$ 1,26), que e a soma das taxas das 8 compras, cobradas em BTC. O CoinGecko (e o site) contam a quantidade BRUTA de cada ordem. Diferenca conhecida e aceita; se um dia valer acertar, lancar uma saida de 0,00001494 como taxa.
    { ticker:'ETH',   cgId:'ethereum',                 qty:3.114868055,  /* 3,114033497->3,114868055 (18/12): +0,000834558 juro do aWETH (MCP: juro 0,027816905 vs 0,026982347), custo zero */ invested:6213.97 },   // ⚡ +0,03655242 qty e +51,81 invested (04/12/2026, 20:27:07): ordem ETH/USDT @ US$ 1.416, bruto 0,036589 - taxa 0,00003658 ETH (0,100%) = liquido 0,03655242. Custo 0,036589 x 1.416 = 51,810024 USDT. ROTACAO nesta perna. 🔹 US$ 1.416 contra 1.513,21 na compra de 03/12 (-6,4%) e 2.398 em 15/09 (-41%). Preco medio cai de US$ 2.003,63 para **US$ 1.996,33** - primeira vez abaixo de 2.000 desde que o medio e acompanhado aqui.   // +0,000645850 (04/12/2026): juro do aWETH por DELTA (0,024993332 -> 0,025639182, derivado do print), custo zero. Confere por fora: supply da AAVE 3,020599 + 0,055539862 parados na carteira = 3,076138 (a carteira nao se moveu).     // ⚡ +0,04097099 qty e +62,06 invested (03/12/2026, 09:22:24): SEGUNDO aporte do dia (R$ 700), dividido quase ao meio entre ETH e BTC. Ordem ETH/USDT @ US$ 1.513,21, bruto 0,041012 - taxa 0,00004101 ETH (0,1%) = liquido 0,04097099. Custo 0,041012 x 1.513,21 = 62,059769 USDT. ROTACAO nesta perna. 🔹 Comprado no dia em que o ETH caiu 11,3% em 24h - 15 minutos antes ele tinha dito que estava "de olho em ETH e BTC, mas ainda sem compras".   // +0,000830283 (28/11/2026): juro do aWETH por DELTA (0,024163049 -> 0,024993332, derivado do print), custo zero. 🔹 O DEPOSITO DE 0,19 ETH NAO MUDA O HOLDING - o ETH so troca de bolso (carteira -> colateral). Confere por fora: supply 3,019953 + 0,014568873 parados na carteira = 3,034522 (a carteira caiu de 0,204569 para 0,014569, exatamente os 0,19 depositados).   // ⚡ +0,062866196 qty e +100 invested (20/11/2026, ~21:00): TERCEIRA e ultima ordem do dia executou — os 100 GHO que restavam viraram **0,06286619558930771 ETH @ US$ 1.590,68** (tx 0x855c2c6b, block 26460813). ✅ Sem gas para ele (filler pagou 0,000204 ETH); Pocket Universe: nao. 🔹 **Os 250 GHO do borrow viraram ETH por completo** — `balanceOf` = 0. As tres execucoes sairam em escada de preco: 1.665,46 -> 1.651,97 -> **1.590,68**, cada ordem mais barata que a anterior. Media ponderada do dia: 250 / 0,153176053 = US$ 1.632,10.  // ⚡ +0,030266344 qty e +50 invested (20/11/2026, ~15:50): SEGUNDA ordem limite do dia executou — mais 50 GHO viraram **0,03026634382566586 ETH @ US$ 1.651,97** (tx 0xe1030e06, block 26457904). ✅ SEM GAS para ele: foi ordem UniswapX, quem pagou foi o filler (0,000487 ETH). Por isso a qty entra cheia, sem desconto. Pocket Universe: nao. Restam **100 GHO** na carteira em ordens que ainda nao pegaram (balanceOf confere). O juro do aWETH deste intervalo nao foi lancado — entra no delta do proximo review.  // ⚡ +0,056385665 qty e +100 invested (20/11/2026 15:43): 100 dos 250 GHO do borrow novo viraram **0,060043513812819166 ETH @ US$ 1.665,46** (tx 0x3d0223b9, Uniswap Universal Router v2.1.2 -> Pool Manager V4). 🔹 O print do Etherscan mostrava SO a perna de saida (100 GHO) porque o ETH volta como transferencia INTERNA, nao ERC-20 — nao foi ordem pendente, executou na hora. Liquido: +0,060043514 comprado -0,004316880 de gas das 3 txs do dia +0,000659031 de juro do aWETH (delta). ⚠️ GAS CARO: US$ 7,20 no dia (borrow US$ 3,90 + swap US$ 2,96 + approve), contra US$ 0,49 em 15/11 — a rede estava congestionada. Isso e 7,2% do que ele comprou. ✅ Pocket Universe: zero nas tres txs.  // ⚡ +0,027295019 qty e +50 invested (15/11/2026, 08:32): SEGUNDA COMPRA ALAVANCADA. Novo borrow de 100 GHO @4,03% as 08:31 (block 26420119) dividido em dois swaps na Velora: 50 GHO -> **0,02724868877267307 ETH @ US$ 1.834,95** (tx 0xfa3d43c2) e os outros 50 em WBTC (ver `holdings.WBTC`). O ETH saiu **no spot exato** (1.834,95 contra 1.835,04 do CoinGecko no mesmo minuto) e 8,4% abaixo da compra de 12/11 (2.004,73). Liquido: +0,027248689 comprado -0,000293380 de gas das 5 txs do dia (borrow + 2 approves + 2 swaps) +0,000339712 de juro do aWETH (delta do supply, custo zero). ✅ Pocket Universe: ZERO nas tres txs — segue desligado.  // ⚡ -0,000096049 (12/11/2026 14:16): gas do DEPOSITO de 0,45 ETH na AAVE (block 26400300, US$ 0,19). O deposito em si NAO muda esta qty — o ETH so sai da carteira e entra no supply, e holdings ja incluem o colateral (mesmo tratamento de 18/09 e 04/11). So o gas sai de verdade. 🔸 O juro do aWETH cresceu 0,00000041 nesse intervalo (menos de um decimo de centavo): nao lancado, entra no proximo delta.  // ⚡ +0,050398702 qty e +100 invested (12/11/2026): PRIMEIRA COMPRA ALAVANCADA DO CICLO NOVO. Ele tomou 100 GHO emprestados na AAVE as 10:43 (block 26399237) e trocou por ETH as 11:15 (block 26399417, tx 0x08975e59): **+0,049882029001411664 ETH @ US$ 2.004,73**, o melhor preco de todas as compras recentes (2.059 a 2.102 em 10/11). Somam-se tambem +0,000639236501143 de juro do aWETH (delta do supply, custo zero) e subtrai-se 0,000122563045728189 de gas do borrow -> liquido +0,050398702457. ⚠️ O GAS DO SWAP (0,000618 ETH) NAO E DELE: a ordem foi UniswapX e quem pagou foi o filler, como em 10/11. 💰 O INVESTED SOBE 100 E ISSO ESTA CERTO, mesmo o dinheiro sendo emprestado: o custo de aquisicao daquele ETH e 100 dolares, e a contrapartida entra como PASSIVO em `debt.aave`, nao como custo negativo. Patrimonio liquido nao muda na hora (ativo +100, divida +100). NAO entra em `contributions` — divida nao e aporte, nao e dinheiro dele. ⚠️ EFEITO COLATERAL ESPERADO, NAO CORRIGIR: o TOTAL_INVESTED sobe 100 sem o patrimonio liquido subir, entao o ROI secundario (o 'base IR', calculado sobre custo de aquisicao) piora. E assim mesmo — comprar alavancado aumenta o custo-base sem aumentar o patrimonio. O ROI em destaque usa `wealthCurve.invested` (aporte externo), que nao se mexe.  // ⚡ +0,059402834 qty e +81,93 invested (10/11/2026, a noite): TRES SWAPS comprando a queda, zerando o caixa. ✅ QTYS EXATAS das internal transactions (prints do explorer em 10/11), o que de fato chegou em barolocapital.eth — antes estavam arredondadas pelo resumo da carteira. Palavras dele: fiz mais 3 swaps agora nessa queda, com os 100$ que faltava tambem pra comprar, zerando o caixa por enquanto. Na ordem: (1) 50 USDT -> **0,02379110251450677** ETH @ 2.101,63 (tx 0x4086...2e35, UniswapX Dutch Order preenchida por MEV bot); (2) 24 USDC -> **0,011432769746369797** ETH @ 2.099,23 (tx 0x934c...2769, UniswapX, filler 0x85d2e260...1f72D); (3) 50 USDT -> **0,024278962169431664** ETH @ 2.059,40 (tx 0xba7c...2c10, Uniswap V4 Pool Manager direto, gas 0,0001 ETH / US$ 0,23). Bruto recebido 0,059502834430308231; liquido do gas **0,059402834** no holding. Medio dos tres: 124 / 0,0595028 = **US$ 2.083,93/ETH**. ✅ So a (3) teve gas porque as duas primeiras foram UniswapX: ordem assinada off-chain, QUEM PAGA O GAS E O FILLER (mesmo motivo da ordem limite de 24/10 ter vindo com Network cost US$ 0) — por isso o resumo da carteira so mostrava gas em uma. ⚠️ TAXA DE INTERFACE DE 1,600% EXATOS NAS TRES, paga para 'Pocket Universe: Fee 4' e descontada do ETH ANTES de chegar na carteira: 0,000386847 + 0,000185899 + 0,000394780 = 0,000967526 ETH (US$ 2,02 em 124 trocados). Nao se desconta de novo (ja esta fora do que entrou), mas e o MESMO 1,6% identificado no swap do repay da Kamino em 02/10 — nao e slippage, e taxa fixa da interface. A Uniswap propria cobra 0,25% e o 1inch 0; em 4 swaps/mes isso da ~US$ 100/ano. ⚠ O INVESTED SOBE SO 81,93, nao 124: as duas pernas de USDT sao ROTACAO e o custo que migra e o custo REAL daqueles USDT (82,13 de invested para 100,25 de qty, proporcional = 81,93), nao o valor de mercado deles; e a perna dos 24 USDC migra ZERO, porque aqueles USDC eram TAXA da pool e entraram a custo zero (mesma logica do RDNT em 08/10: rotacao nao cria custo do nada). TOTAL_INVESTED nao muda.  // ⚡ +0,3383 qty e +742,37 invested (10/11/2026): FECHAMENTO DA POOL ETH/USDC v4. A tx devolveu +0,3384 ETH (posicao 0,328 + 0,011 de taxa) e o gas foi 0,0001 ETH -> liquido +0,3383 no holding. O invested sobe 742,37 porque o custo que estava ESTACIONADO no USDT desde 29/10 migra agora para o ETH (mesmo tratamento de 14/07/2026); TOTAL_INVESTED nao muda, NAO e aporte. Preco medio do pacote: 742,37 / 0,3384 = US$ 2.194,36/ETH, contra o mercado em 2.090,33 na saida - a pool comprou na descida inteira do range, entao o medio dela fica ACIMA do spot de hoje por desenho. ⚠ No CoinGecko ele lanca 0,3384 (bruto, sem o gas): a diferenca de 0,0001 ETH (US$ 0,21) e estrutural, igual a das taxas do BTC, e NAO se lanca.  // +0,000213757 (06/11/2026): juro do aWETH desde 04/11 (0,02230989757338056 -> 0,022523655, derivado do print), custo zero. US$ 0,48 na semana.   // +0,000428 (04/11/2026): juro do aWETH desde 31/10 (0,0218815 -> 0,02230989757338056, MCP), custo zero. ⚠️ O DEPOSITO DE 0,0652 ETH NA AAVE DO MESMO DIA **NAO** MUDA ESTA QTY — o ETH so saiu da carteira e entrou no supply, e holdings ja incluem o colateral. Mesmo tratamento do deposito de 0,08 ETH em 18/09/2026. O que muda sao `defi.aave.supply.WETH` e `principals.aave.WETH`.  // +0,000389422 e base reajustada (31/10/2026): juro do aWETH desde 29/10 por DELTA (regra 4). O juro de hoje sai do print por derivacao, nao do MCP (sem MCP da Aave nesta sessao): deposits US$ 5.192,34 menos earnings US$ 49,15 sobre o principal 2,289740094733585726 da o preco do oraculo US$ 2.246,19; 49,15/2.246,19 = 0,021881502 de juro, e 2,289740094733585726 + isso = 2,311621502 — o print mostra 2,3116 ✓. Delta = 0,021881502 - 0,021492079899159378 (29/10) = +0,000389422 (US$ 0,88), custo zero. A base tambem passou de 2,407841 para 2,407841374, que e o que o print do CoinGecko mostra hoje — o site vinha com 3 casas a menos por arredondamento de um lancamento antigo (0,000000374, fracao de centavo).  // +0,00053 (29/10/2026): juro do aWETH desde 24/10 (0,020961978554540399 -> 0,021492079899159378, MCP), custo zero.  // +0,04332 qty e +100 invested (24/10/2026, fim da tarde): EXECUTOU a ordem limite (a) da Uniswap — 100 USDT -> 0,04332 ETH @ 2.308,60. O ETH furou o preco da ordem na mesma tarde: minima de US$ 2.286,76 as 15:30 UTC (CoinGecko OHLC), pouco depois do saque das 14:41. ROTACAO, nao aporte — os 100 USDT sairam do supply da AAVE no mesmo dia, ja eram do portfolio; o custo migra do USDT para o ETH e o TOTAL_INVESTED nao muda. Sem gas extra: ordem limite da Uniswap e off-chain, o filler paga o gas e o custo ja esta no preco (Network cost US$ 0). ⚠️ No CoinGecko ele digitou 0,0433 (4 casas) em vez de 0,04332 — 0,00002 ETH a menos (~US$ 0,05); se nao corrigir, o `cgMirror` acusa isso como pendente para sempre.   // +0,00008 (24/10/2026): juro do aWETH desde a quitacao de 23/10 (0,020882033267722674 -> 0,020961978554540399, MCP), custo zero. O gas de 0,0001 ETH (US$ 0,19) do saque de 200 USDT NAO e descontado — mesmo tratamento do gas desde 15/07/2026 (aqui o gas comeu o juro da semana, mas a regra vale).   // +0,0000035 (23/10/2026): juro do aWETH entre o review e a quitacao (0,020878497926142669 -> 0,020882033267722674, MCP), custo zero.  // +0,000794 (23/10/2026): juro do aWETH desde 16/10 (0,020084290403746695 -> 0,020878497926142669, MCP), custo zero.  // +0,0007 (16/10/2026): juro do aWETH desde 09/10 (0,019384 -> 0,020084, MCP), custo zero.  // +0,00083 (09/10/2026): juro do aWETH desde 02/10 (0,018554 -> 0,019384, print), custo zero.  // +0,0031 qty e invested INALTERADO (08/10/2026): 7,91 USDC -> 0,0031 ETH na Uniswap V4 (Arbitrum, tx 0x0431...dc2d), pagos com a venda total do RDNT. O RDNT era AIRDROP (invested 0), entao o custo que migra na rotacao e ZERO — somar os 7,91 aqui criaria custo do nada e inflaria o TOTAL_INVESTED sem nenhum dolar novo ter entrado. Como o patrimonio nao muda na rotacao, o invested tambem nao pode mudar. Gas das 2 txs ~US$ 0,012, nao descontado (mesmo tratamento do gas desde 15/07/2026).  // +0,02 qty e +51,54 invested (07/10/2026): compra de 0,0200 ETH por 51,54 USDT na carteira EVM (tx 0xeff6cb...1aa167). ROTACAO, nao aporte — os 50 USDT eram o resto do saque da AAVE de 15/09 que ficou na carteira (dos 300: 200 viraram ETH em 15-16/09, 50 em 24/09, estes 50 agora). Os outros 1,54 vieram de 1,54 USDC de troco que estava na carteira e NAO estava contabilizado no site: trocado por USDT no 1inch (tx 0x8eb7...d735) minutos antes. Por isso o invested sobe 51,54 e o USDT so baixa 50 — o total investido sobe 1,54, que e CORRECAO DE REGISTRO (o patrimonio estava subestimado nesse valor), nao aporte nem ganho. Gas de 0,0001 ETH (US$ 0,25) NAO descontado, mesmo tratamento do gas em SOL (decisao de 15/07/2026).  // qty 2,338054->2,338483 (02/10): juro do aWETH 0,018125328 -> 0,018554029 (MCP), custo zero.  // qty 2,337575->2,338054 (29/09): juro do aWETH 0,017646465 -> 0,018125328 (MCP). qty 2,317675->2,337575 e invested 4674,26->4724,26 (25/09/2026): compra de 24/09 (+0,0189 ETH @ ~US$ 2.645) paga com 50 dos 100 USDT sacados da AAVE em 15/09 — ROTACAO, nao aporte (custo migra do USDT). No CoinGecko ele digitou 0,189, 10x a mais; ver cgMirror + 0,001000116 de juro do aWETH desde 18/09 (0,016646349 -> 0,017646465, MCP). qty 2,317635->2,317675 (18/09, apos o deposito): juro do aWETH 0,016605882 -> 0,016646349 (MCP). Deposito de 0,08 ETH na AAVE em 18/09 so muda de lugar (carteira -> supply), nao a qty. qty 2,31739->2,317635 (18/09): +0,000244777 ETH de juro do aWETH desde 16/09 (0,016361105 -> 0,016605882, MCP), custo zero.  qty 2,23317->2,31739 e invested 4474,26->4674,26 (16/09/2026): compras de 0,041698997 (15/09) + 0,041916377 (16/09) = +0,083615374 ETH por US$ 200, pagos com USDT sacado da AAVE (ROTACAO, nao aporte — custo migra do USDT) + 0,000607 ETH de juro do aWETH desde 11/09 (0,015754006 -> 0,016361105, MCP).  qty 2,23062->2,23317 (11/09/2026): +0,00255 ETH de juro da AAVE desde a reconciliacao de 22/08 (earnings 0,0132 -> 0,015754, MCP), custo zero — pendente no CoinGecko, ver cgMirror. -406,27: custo do ETH que virou a pool e foi vendido no fechamento dela (transferido para o USDT, total investido nao muda)
    // SOL 24,765222 -> 24,93 em 04/09/2026: MESMO caso do USDS logo abaixo — o holding
    // estava ABAIXO do supply da Kamino (24,93), violando o invariante de que holdings
    // incluem o colateral (o piso do holding e sempre o supply). A diferenca (0,164778 SOL,
    // ~$16,70) e yield acumulado que o CoinGecko nunca acompanhou. Entra a CUSTO ZERO, entao
    // `invested` fica em 2533.36 — juro e renda, nao aporte. Mesmo tratamento do SOL em
    // 15/07/2026 e do USDS em 04/09/2026.
    // Os ~0,04996 SOL de gas na carteira seguem FORA da contabilidade por decisao do Lucas
    // (15/07/2026, ~$5) — por isso o holding fica igual ao supply, nao supply + carteira.
    // ✅ CONFIRMADO PELO LUCAS (05/09/2026): "esse 0.1648sol foram ganhos mesmo, custo zero"
    // — ele vai espelhar no CoinGecko como 'transferencia de entrada' (custo 0). O valor
    // aqui esta certo; NAO puxar de volta para 24,765222 na proxima leitura de print.
    // ⚠️ MUDOU EM 07/10/2026: o holding de SOL NAO e mais igual ao supply da Kamino.
    // Agora sao DUAS partes — supply da Kamino + SOL comprado na OKX (0,36367745). A regra antiga
    // ("holding = supply") valia enquanto todo o SOL estava no protocolo; se alguem igualar o holding
    // ao supply num review futuro, APAGA o SOL da corretora. O yield da Kamino passa a entrar por
    // DELTA do supply (mesmo tratamento que ETH e USDT ja usam desde 11/09/2026).
    { ticker:'SOL',   cgId:'solana',                   qty:33.480144248,  /* 33,168310769->33,187307298 (18/12): +0,018996529 yield Kamino (delta do supply 33,15825->33,177247, API ao vivo), custo zero */ invested:3030.18 },   // ⚡ +0,29283695 qty e +17,55 invested (22/12/2026, 17:58:58): EXECUTOU a ordem limite deixada em 18/12. SOL/USDT @ US$ 59,69, bruto 0,294013 - taxa 0,00117605 SOL (0,400%) = liquido 0,29283695. Custo 0,294013 x 59,69 = 17,549636 USDT. 🔹 ROTACAO, nao aporte: o custo bate na 5a casa com os 17,549663 que estavam reservados desde 18/12 - era AQUELA ordem, e a sobra (35,34) e exatamente o aporte de 22/12, que segue esperando. `contributions` nao muda. 🔹 NAO foi minimo: US$ 59,69 contra os 53,60 de 05/12 e 56,17 de 11/12 - o SOL subiu ~4% no dia e a ordem pegou na alta. Ainda assim o preco medio CAI de US$ 90,78 para **US$ 90,51**, porque 59,69 esta bem abaixo do medio. ⚡ +1,04846149 qty e +58,95 invested (11/12/2026, 16:36:55): A ORDEM LIMITE DE ETH VIROU SOL. Palavras dele: 'troquei o aporte de ETH pra SOL que estava pendente' - os ~59,25 USDT reservados desde 05/12 numa ordem de compra de ETH foram realocados para SOL. Ordem SOL/USDT @ US$ 56,17, bruto 1,049511 - taxa 0,00104951 SOL (0,100%) = liquido 1,04846149. Custo 1,049511 x 56,17 = 58,951033 USDT. ROTACAO, nao aporte. 🔹 US$ 56,17 contra 53,60 em 05/12 (+4,8%) e 61,69 no domingo 07/12 (-9,0%). Preco medio cai de US$ 92,02 para **US$ 90,88**. 🔹 Quinta compra de SOL em nove dias: ele concentrou o fluxo em SOL desde 03/12, e o ETH ficou de fora desde 25/09.    // ⚡ +2,91563346 qty e +163,12 invested em TRES compras (04-05/12/2026), todas em queda: (1) 04/12 19:47:11 @ US$ 57,42 - a ordem limite deixada as 15:59 executou, bruto 0,874119 - taxa 0,00087411 = liquido 0,87324489, custo 50,191913; (2) 04/12 20:26:42 @ US$ 57,15, bruto 0,943522 - taxa 0,00094352 = liquido 0,94257848, custo 53,922282; (3) 05/12 10:20:19 @ US$ 53,60, bruto 1,100911 - taxa 0,00110091 = liquido 1,09981009, custo 59,008830. ROTACAO nas tres - o dinheiro novo entrou em `contributions` quando o fiat virou USDT. 🔹 O SOL CAIU 14,9% EM DOIS DIAS (63,00 em 03/12 -> 53,60) e ele comprou nos quatro degraus. Preco medio desaba de US$ 95,65 para **US$ 92,02** - a maior queda do medio do SOL registrada aqui. 🔹 Ele passou a comprar SOL em vez de BTC: das seis compras de 04-05/12, quatro foram SOL.   // +0,01 (04/12/2026): yield da Kamino por DELTA do supply (27,42 -> 27,43, print), custo zero. Fora da Kamino seguem 1,754215819 = OKX 1,68858373 + 0,065632089 na carteira Phantom, a mesma poeira de 28/11 - e essa identidade que confirma que nada mais se moveu.  ,   // ⚡ +1,68858373 qty e +106,49 invested (03/12/2026, 09:09:52): o APORTE EM FIAT de hoje virou SOL, nao BTC - "decidi comprar mais SOL dessa vez". Ordem SOL/USDT @ US$ 63,00, bruto 1,690274 - taxa 0,00169027 SOL (0,1%) = liquido 1,68858373. Custo 1,690274 x 63 = 106,487262 USDT. ROTACAO nesta perna: o dinheiro novo entrou em `contributions` quando o fiat virou USDT. 🔹 Terceira compra de SOL em queda: 68,61 (20/11) -> 66,94 (25/11) -> 63,00 hoje, -8,2% no periodo. ETH e BTC estao no radar dele, sem compra ainda.    // +0,007904745 (28/11/2026): yield da Kamino por DELTA do supply (27,412095 -> 27,42, print), custo zero. ⚠️ O delta carrega a imprecisao de 2 casas do print (ver `defi.kamino.supply.SOL`): o real esta entre +0,003 e +0,009, ±US$ 0,35. A carteira fora da Kamino segue em 0,065632089, inalterada - e essa identidade que confirma que nada mais se moveu.   // 25/11/2026 17:31 — DEPOSITO NA KAMINO NAO MUDA O HOLDING (o SOL so troca de bolso: carteira -> colateral). O delta de +0,000240730 e outra coisa: +0,000270288 de juro acumulado desde a leitura das 14:51 (custo zero) MENOS 0,000031544 de gas da transacao. Conferencia direta, que e o fato: supply 27,412095254918183778 + carteira 0,065632089 = 27,477727344 (ambos on-chain no mesmo slot).   // ⚡ +0,759395297 qty e +50 invested (25/11/2026 11:51): os 50 USDC que sobraram do borrow de 20/11 viraram SOL. Swap pela **Phantom**: pagou 50,0001 USDC, recebeu **0,74695 SOL**, taxa de rede 0,00003 SOL — liquido +0,746917437 na carteira (conferido on-chain). Mais +0,012477860 de juro da Kamino (delta do supply desde 20/11, custo zero). ⚠️ PRECO 0,86% ACIMA DO SPOT: pagou US$ 66,94 contra US$ 66,37 de mercado no mesmo minuto. Isso e a **taxa de swap da Phantom (0,85%)**, nao slippage — em 20/11, pelo Jupiter direto, a diferenca foi de 0,18%. Nestes 50 custou US$ 0,43; o terceiro caso de taxa de interface identificado (Pocket Universe 1,6% em 10/11, roteador da Velora, agora Phantom). 🔹 O SOL ficou NA CARTEIRA, nao foi depositado na Kamino. Conferencia que fecha: supply 26,671822980924251286 + carteira 0,805663633 = 27,477486614 ✓.  // ⚡ +0,818091317 qty e +50 invested (20/11/2026 15:38): borrow de 100 USDC na KAMINO, dos quais 50 viraram **0,728792194 SOL @ US$ 68,61** (Jupiter v6 via BisonFi, assinatura 3SQt2firo). Decomposicao do delta: +0,728792194 comprado (invested +50) +0,039339857 de juro da Kamino (custo zero, 14 dias desde o print de 06/11) +0,049959266 de **CORRECAO DE REGISTRO**. ⚠️ A CORRECAO: o site assumia a carteira Solana ZERADA desde 04/11, mas ela tinha 0,04996 SOL que nunca foram contados — o patrimonio estava subestimado em ~US$ 3,40. Nao e ganho nem aporte; origem provavel e reward de Kamino resgatado. Conferencia que fecha: supply Kamino 26,659345121373223813 + carteira 0,058746196 = 26,718091317 ✓ (os dois lidos on-chain hoje). Das 0,728792194 compradas, 0,720005264 foram DEPOSITADAS na Kamino minutos depois (tx 4nYPQuRo, programa KLend) — deposito nao muda o holding, so o supply e o principal.  // +0,007688327 (06/11/2026): yield da Kamino por DELTA do supply (25,892311673 -> 25,90, print), custo zero. Holding = supply porque a carteira Solana e a OKX estao zeradas — o print da OKX de hoje NAO lista SOL, confirmando o saque total de 04/11. ⚠ A regra 4 continua valendo: se ele comprar SOL fora de novo, igualar ao supply apagaria a compra.   // +0,004961293 (04/11/2026) = +0,01 de yield da Kamino (supply 25,12 -> 25,13) MENOS 0,005038707 de taxa de saque da OKX (os 0,76735038 que estavam la chegaram na carteira como 0,762311673 — print da Kamino, campo 'Available'). Yield entra a custo zero; a taxa de saque reduz a QTY e nao o `invested` (o que ele pagou pelo SOL nao mudou), mesmo tratamento das taxas de compra. ⚠️ A composicao mudou: era Kamino + OKX, agora e Kamino + CARTEIRA SOLANA (ele sacou da corretora para depositar no protocolo).  // +0,03 (31/10/2026): yield da Kamino por DELTA do supply (25,09 -> 25,12, print), custo zero. FECHA EXATO contra a corretora: Kamino 25,12 + OKX 0,76735037 (print do portfolio de hoje) = 25,88735037 contra 25,88735038 do holding — 1e-8 de arredondamento. E a validacao mais forte que esta linha ja teve.  // +0,02 (23/10/2026): yield da Kamino por DELTA do supply (25,07 -> 25,09, print), custo zero. = Kamino 25,09 + OKX 0,76735038 (print da OKX confere).  // +0,02 (16/10/2026): yield da Kamino (25,05 -> 25,07, print), custo zero. = Kamino 25,07 + OKX 0,76735037 (print da OKX confere).  // +0,02 (09/10/2026): yield da Kamino (25,03 -> 25,05), custo zero. = Kamino 25,05 + OKX 0,76735038 (confere o print da OKX).  // +0,40367293 qty e +42,75 invested (08/10/2026): compra de 0,404077 SOL @ US$ 105,90 na OKX (ordem 399...400, 14:26), taxa 0,00040407 SOL (0,1%) -> liquido 0,40367293. Paga com USDT que ja estava na corretora: ROTACAO, nao aporte. Lancada no CoinGecko por ele. NOTA: taxa de 0,1% aqui contra 0,4% na compra de SOL de 07/10 — a de 07/10 e que destoou (provavel ordem a mercado contra limite).  // +0,36367745 qty e +42,48 invested (07/10/2026): compra de 0,365138 SOL @ US$ 116,37 na OKX (ordem 398...648), taxa 0,00146055 SOL (0,4%, cobrada em SOL) -> liquido 0,36367745. Paga com USDT que ja estava na corretora: ROTACAO, nao aporte.  // 24,98->25,03 (02/10): supply da Kamino, yield custo zero.  // 24,95->24,98 (18/09): supply da Kamino, yield custo zero.  24,94->24,95 (11/09): supply da Kamino, yield custo zero.  // invested = "Custo total" do CoinGecko (print 09/09/2026), fonte canonica. Era 2.533,36: o lancamento de 04/07 somou 53,92 por 0,66 SOL (preco do DIA do registro, $81,70) quando a compra real foi 0,661425 @ $62,26 = $41,18. Qty 24,93->24,94 acompanha o supply da Kamino (yield, custo zero).
    { ticker:'ADA',   cgId:'cardano',                  qty:375.245,    invested:530.95  },
    { ticker:'EIGEN', cgId:'eigenlayer',               qty:131.44388802, invested:45.87 },
    { ticker:'RDNT',  cgId:'radiant-capital',          qty:0,          invested:0       },  // POSICAO ENCERRADA em 08/10/2026 (7.290,46 -> 0): vendido TUDO em 2 swaps no 1inch (Arbitrum) — 6.913,01 (tx 0xd4ed...ee8b) + 365,05 (tx 0xf218...2d54) = 7.278,06 RDNT por 7,9029 USDC, US$ 0,001086/un. O dinheiro virou 0,0031 ETH no mesmo dia. Palavras dele: "RDNT subiu 150% e aproveitei e vendi o que eu tinha... pra nao ver mais". invested era 0 (airdrop), entao a venda realiza US$ 7,90 de ganho contabil e o TOTAL_INVESTED nao muda. ✅ FECHA A PENDENCIA DE 22/08/2026: o site tinha 7.290,46 e o CoinGecko 7.278,07 (12,39 a menos, deixado de lado por valer 1 centavo). A venda on-chain de 7.278,06 prova que o CoinGecko estava CERTO e o site contava 12,40 a mais; com a posicao zerada dos dois lados a divergencia deixa de existir. O protocolo Radiant foi hackeado em 2025 (1.079,17 ARB em stake perdidos, ~US$ 671, fora do P&L de pools) — a posicao ja estava economicamente morta.
    { ticker:'POL',   cgId:'polygon-ecosystem-token',  qty:190.13,     invested:143.88  },  // 🔹 190,113 -> 190,13 (23/11/2026): o print do portfolio do CoinGecko mostra 190,13 e o site vinha com 190,113. Diferenca de 0,017 POL = **US$ 0,0013**, poeira pura; nenhuma transacao no meio, e arredondamento de leitura de print antigo. Alinhado ao CoinGecko pelo mesmo criterio de 22/08/2026 (ele e a fonte das quantidades). Se um dia houver varredura on-chain da carteira, conferir contra o saldo real.  // qty 190,13 -> 190,113 (print CG 09/11/2026): o print de 01/09 foi lido com uma casa a menos. Nao houve transacao de POL no meio — e leitura, nao movimento. Impacto US$ 0,0015; o custo nao muda.  // qty 218.07->190.13 (print CG 01/09); custo do CG segue 143,88 => ajuste de contagem, nao venda
    { ticker:'ZK',    cgId:'zksync',                   qty:876,        invested:0       },
    { ticker:'XAI',   cgId:'xai-blockchain',           qty:898.879,    invested:164.52  },
    { ticker:'ZETA',  cgId:'zetachain',                qty:51.1434,    invested:0       },
    { ticker:'SCR',   cgId:'scroll',                   qty:0.0018,     invested:0       }
  ],

  // Stablecoins (também já no total CoinGecko).
  stables: [
    // USDT 2198,08879 -> 2201,81879 (11/09/2026): +3,73 de juro da AAVE desde 22/08
    // (earnings 17,19 -> 20,917508, MCP). Custo zero, invested inalterado. O CoinGecko
    // ficou em 2198,08879 (22/08 + o deposito de 408,56 em 28/08, que e principal) —
    // pendente de lancar, ver cgMirror. Conferencia: AAVE 2016,818486 + corretora 185
    // + carteira ~0,27 = 2202,09 (o ~0,27 de diferenca e arredondamento de 22/08).
    // USDT 2201,81879 -> 2002,77816 e invested 2179,19 -> 1979,19 (16/09/2026): 200 USDT viraram ETH (rotacao;
    // o custo migra para o ETH, total investido nao muda) + 0,959374 de juro do aUSDT desde 11/09
    // (20,917508 -> 21,876882, MCP). Saque de 300 USDT da AAVE em 15/09: 200 foram pro ETH, 100 seguem fora da AAVE.
    // 🔸 BABY (Babylon) 16,96916228 = US$ 0,23 na OKX (print 02/10/2026) NAO entra na
    // contabilidade — mesmo tratamento dos ~0,05 SOL de gas na carteira (decisao de
    // 15/07/2026): valor abaixo do custo de registrar. Se um dia virar posicao, criar
    // entrada em holdings. O BRL 0,00003629 da OKX idem.
    // ✅ CONFERIDO contra o saldo da OKX (print 02/10/2026): dos 1.906,15 de USDT, 1.721,13
    // estao no supply da AAVE e 185,02 fora dela — 134,98 na OKX + ~50 na carteira EVM
    // (4 centavos de diferenca, arredondamento). Corrige a nota de 29/09 que dizia que o
    // caixa em corretora tinha acabado: NAO acabou. Reconstrucao: os 185 de caixa de 22/08
    // viraram 135 quando 50 compraram BTC na OKX em 28/09; e dos 300 sacados da AAVE em
    // 15/09, 200 viraram ETH em 15-16/09 e 50 em 24/09, sobrando ~50 na carteira EVM.
    { ticker:'USDT', cgId:'tether',           qty: 35.34191656, invested:  35.35  },   // ⚡ 25/12/2026: +17,23514493 do aporte as 14:25 e -17,234818 da compra de BTC as 14:26, um minuto depois. ⏳ Os 35,34 continuam na ORDEM LIMITE DE SOL de 22/12 (17:34:42), que o print de hoje mostra aberta: 0,623088 SOL @ US$ 56,72 = 35,34155136 USDT reservados - bate na 4a casa com o saldo. Enquanto o SOL nao cair aos 56,72, fica parada. ⚡ -17,549636 (22/12/2026, 17:58:58): a ordem limite de SOL deixada em 18/12 EXECUTOU e consumiu exatamente o que ela reservava. ⏳ Os 35,34159009 que sobram sao o aporte de 22/12, ainda numa ordem de SOL em aberto. ⚡ +35,34156306 (22/12/2026, 16:09:21): APORTE DA SEMANA, que ele fez na SEGUNDA porque a sexta cai no Natal. R$ 200,00 @ 5,6534 = 35,37694 brutos - 0,03537694 de taxa. ⏳ NAO E CAIXA LIVRE: somado aos 17,549663 que ja estavam reservados, sao 52,89 USDT numa ORDEM LIMITE DE COMPRA DE SOL em aberto (palavras dele: 'coloquei uma ordem spot em SOL, quando bater te mando aqui'). Quando executar sera ROTACAO - o custo migra do USDT para o SOL e `contributions` nao muda. 🔹 A TAXA DESPENCOU: 0,100% contra os 0,400% das OITO conversoes anteriores. Economia de 4x no fiat; se for permanente, muda a conta de custo de entrada.   // ⚡ +17,549663 (18/12/2026): o que sobrou do aporte de R$ 200 depois da compra de BTC (35,089578 liquidos - 17,539915). ⏳ NAO E CAIXA LIVRE: esta reservado numa ORDEM LIMITE DE COMPRA DE SOL que ele deixou em aberto esperando preco mais baixo. Quando executar sera ROTACAO - o custo migra do USDT para o SOL, `contributions` nao muda. Mesmo padrao de 05/12 (aquela ordem era de ETH e acabou virando SOL em 11/12). O `invested` acompanha a qty porque e a parte do aporte que ainda nao virou token.    // ⚡ 11/12/2026 16:48: zerado - o saldo foi junto no saque da OKX e virou WBTC.   // ⚡ 11/12/2026: entraram 17,33047968 do aporte da sexta e sairam 76,330422 em duas compras (BTC 17,379389 + SOL 58,951033), consumindo tambem os ~59,25 que estavam reservados na ordem limite de ETH. ✅ NAO HA MAIS ORDEM EM ABERTO - o caixa volta a ser poeira (0,25 USDT) e a convencao de 23/11 segue valendo (o USDT nao esta na lista do CoinGecko, entao o espelho so acompanha o holding). A diferenca de 0,046 entre qty e invested e a divergencia estrutural antiga, herdada - nao e erro novo.    // ⚡ 04-05/12/2026: entraram 221,39847948 de dois aportes (103,39100508 em 04/12 e 118,0074744 em 05/12) e sairam 214,933049 em quatro compras (SOL x3 e ETH x1). ⏳ ESSES ~59,25 USDT NAO SAO CAIXA LIVRE: estao reservados numa ORDEM LIMITE DE COMPRA DE ETH que ele deixou em aberto esperando preco mais baixo. Quando executar sera ROTACAO - o custo migra do USDT para o ETH, `contributions` nao muda. Mesmo padrao da ordem de SOL que executou em 04/12 as 19:47. O `invested` acompanha a qty porque e a parte dos aportes que ainda nao virou token.    // ⚡ +105,06144648 do aporte e -52,529749 da compra de BTC (04/12/2026, tarde) = +52,53 de saldo. ⏳ ESSES ~52,53 USDT NAO SAO CAIXA LIVRE: estao reservados numa ORDEM LIMITE DE COMPRA DE SOL que ele deixou em aberto esperando preco mais baixo (SOL rondava US$ 66 na hora). Quando executar sera ROTACAO - o custo migra do USDT para o SOL, `contributions` nao muda. Mesmo padrao de 06/11 e 24/10. O `invested` sobe os 52,53 porque e a parte do aporte que ainda nao virou token; assim o TOTAL_INVESTED sobe exatamente os 105,06 do aporte, sem sobra nem falta.    // 04/12/2026: +17,47490964 do aporte e -17,472205 da compra de BTC = +0,0027 de troco. Poeira: o `invested` da sobra nao muda e o TOTAL_INVESTED sobe exatamente os 17,47 do aporte.    // 03/12/2026 (2o aporte): +124,109937 e -124,109827 nas duas compras. O aporte foi gasto inteiro - sobraram 0,00011 USDT, entao o `invested` da poeira nao muda.    // 03/12/2026: +106,343976 do aporte e -106,487262 da compra de SOL. A compra consumiu MAIS do que o aporte liquido, comendo tambem os 0,14 de troco que estavam parados desde 27/11 - por isso o `invested` CAI de 0,34 para 0,20. TOTAL_INVESTED sobe exatamente os 106,34 do aporte.    // 27/11/2026: +36,098865 do aporte e -35,955568 da compra de BTC = +0,143297 de troco. O `invested` sobe 0,14 (a parte do aporte que NAO virou BTC) - assim o TOTAL_INVESTED sobe exatamente os 36,10 do aporte, sem sobra nem falta.   // +17,4703 e logo -17,4710 (13/11/2026) = liquido -0,0000691 qty, invested inalterado. APORTE SEMANAL de R$ 100,00 convertidos @ **5,724** (par USDT/BRL, 12:40:00, taxa ZERO) que virou BTC 3h53 depois. A compra consumiu 0,0007 a mais do que entrou, tirado do caixa de 0,247 — arredondamento, nao vale perseguir. ⚠️ O CAMBIO SEGUE SUBINDO: 5,0822 (23/10) -> 5,4924 (30/10) -> 5,5906 (06/11) -> **5,724** hoje. Em tres semanas o real caiu 12,6% e os mesmos R$ 100 renderam **17,47 USDT contra 19,68** — 11,2% a menos de dolar. Como a regua dele e em REAIS (confirmado em 09/10: 'e 50 reais mesmo'), o aporte anual em dolar encolheu de ~US$ 1.023 para ~US$ 908 so por cambio.  // ⚡ -100 qty e -81,93 invested (10/11/2026, a noite): CAIXA ZERADO. Os 100 USDT que estavam reservados na ordem limite (b) da Uniswap (0,04564 ETH @ 2.191,11, criada em 24/10) foram gastos em dois swaps a mercado de 50 - ele nao esperou a ordem, comprou na queda. ROTACAO, nao aporte. O custo migra PROPORCIONAL ao custo real: 82,13 x (100 / 100,24709173) = 81,93; sobram 0,20 de custo para os 0,247 USDT de sobra. Migrar 100 seria inventar 18 dolares de custo que nunca existiram - o invested estava abaixo da qty de proposito porque ~18 dos 100 sacados da AAVE em 24/10 eram juro do aUSDT, a custo zero.  // ⚡ invested 824,50 -> 82,13 (10/11/2026), qty INALTERADA: o custo de 742,37 que estava estacionado aqui desde 29/10 (quando os 755,12 USDT viraram 742,37 USDC e montaram a pool) MIGROU PARA O ETH no fechamento. Era exatamente o que a nota de 29/10 previa: o USDT ficaria com qty 100,20 e custo 824,45 ate a pool fechar, e nao era erro. Agora o custo pousou no ativo certo. Sobram 82,13 de custo para 100,25 USDT porque ~18 dos 100 sacados da AAVE em 24/10 eram JURO do aUSDT, que entrou a custo zero - stable com invested abaixo da qty e o normal aqui.  // -17,86 qty e invested (08/11/2026, 18:54:39): a ordem limite de BTC deixada na sexta 06/11 executou no domingo. ROTACAO — o custo migra para o BTC. Caixa da OKX: 17,887 -> 0,027 (sobra de arredondamento). Os outros ~100,22 NAO sao caixa livre: 100 estao reservados na ordem limite (b) da Uniswap (0,04564 ETH @ 2.191,11, vence 23/11/2026) e 0,22 sao sobras acumuladas.  // +17,88726373 qty e +17,89 invested (06/11/2026, 14:49:14): APORTE SEMANAL de R$ 100,00 convertidos @ 5,5906 (par USDT/BRL, taxa ZERO). ⏳ Os USDT seguem no caixa da OKX: ele deixou uma ORDEM DE COMPRA DE BTC em aberto e avisa quando bater. Quando executar sera ROTACAO (o custo migra para o BTC), nao aporte novo. ⚠️ O CAMBIO CONTINUA SUBINDO: 5,0822 (23/10) -> 5,4924 (30/10) -> 5,5906 hoje. Os mesmos R$ 100 renderam 17,89 USDT contra 19,68 ha tres semanas — 9% a menos de dolar pelo mesmo dinheiro.  // +18,20684 qty e +18,21 invested, e logo -18,19 nos dois (30/10/2026) = liquido +0,01684 qty, +0,02 invested. APORTE SEMANAL de R$ 100,00 convertidos @ 5,4924 (par USDT/BRL, 14:19:14, taxa ZERO) que 7 minutos depois virou BTC. ⚠️ O CAMBIO SALTOU: 5,0822 em 23/10 -> 5,4924 hoje (+8,1% em uma semana) — os mesmos R$ 100 renderam 18,21 USDT contra 19,68 na semana passada. A OKX mostra o lado BRL como US$ 18,41 (cambio comercial ~5,432) contra os 18,20684 USDT entregues: ~1,2% de spread, bem menor que os 2,9% de 16/10.  // +0,427842 (29/10/2026): juro do aUSDT desde 24/10 (28,791148 -> 29,218990, MCP), custo zero.  // ⚡ -755,119968 qty e `invested` INALTERADO (29/10/2026): o USDT inteiro saiu da AAVE, virou 742,37 USDC na Velora e montou a pool ETH/USDC v4 (ver `defi.uniswapV3`). A qty SAI porque a pool ja e contada em `uniswapV3.pooled` — contar nos dois seria dupla contagem do mesmo dinheiro. O `invested` FICA: e o mesmo tratamento do ETH quando virou pool em 14/07/2026 (o custo so migrou no fechamento, 'transferido para o USDT, total investido nao muda'). `uniswapV3` nao tem campo de custo, entao baixar o invested aqui derrubaria o TOTAL_INVESTED em 755 e inflaria o ROI por artefato. Por isso o USDT fica com qty 100,20 e custo 824,45 ate a pool fechar — e esperado, nao e erro.   // -49,26 qty e invested (24/10/2026, 12:09:57): compra de 0,00061885 BTC na OKX paga com o caixa que ja estava la. ROTACAO — o custo migra para o BTC. Caixa da OKX: 49,32 -> 0,06.   // -100 qty e -100 invested (24/10/2026, fim da tarde): a ordem limite (a) executou e os 100 USDT viraram 0,04332 ETH. ROTACAO — o custo migra 1:1 para o ETH, `contributions` INALTERADA. Sobram 100 USDT reservados na ordem (b) (0,04564 ETH @ 2.191,11, vence 23/11/2026), que NAO executou: a minima do dia foi 2.286,76, bem acima do preco dela.   // +0,063402 (24/10/2026): juro do aUSDT desde a quitacao de 23/10 (28,727746 -> 28,791148, MCP), custo zero. ⚡ SAQUE DE 200 USDT DA AAVE no mesmo dia (14:41 UTC) NAO muda esta qty nem o invested: o USDT so mudou de lugar (supply da AAVE -> carteira EVM), continua no portfolio. Os 200 estao reservados em DUAS ORDENS LIMITE de compra de ETH na Uniswap, criadas 24/10 11:42-11:43: (a) 100 USDT -> 0,04332 ETH @ 2.308,6 USDT/ETH, expira 31/10/2026; (b) 100 USDT -> 0,04564 ETH @ 2.191,11 USDT/ETH, expira 23/11/2026. Mercado na hora: US$ 2.341,12. PENDENTES — enquanto nao executarem, nada muda. Quando executarem sera ROTACAO (o custo migra do USDT para o ETH), nunca aporte. Ele ainda NAO lancou no CoinGecko: vai esperar a execucao para dar a saida do USDT e a entrada do ETH de uma vez.   // -770 qty e -770 invested (23/10/2026, 17:19): QUITACAO DA DIVIDA DA AAVE. Os 770 USDT sacados do supply viraram 769,14 USDC no 1inch e pagaram os 768,40 de divida. NAO e compra nem venda: o ativo sai e o passivo some junto, entao o patrimonio cai so 1,60 (0,86 de slippage do swap + 0,74 da sobra em USDC que ficou fora da contabilidade). O custo migra 1:1, mesmo tratamento das compras. ⚠️ ELE PRECISA DAR SAIDA DE 770 USDT NO COINGECKO — nao e yield, e saida de ativo; ate la o `cgMirror` fica 766 acima e o yield-to-mirror vai acusar negativo. // +0,004710 (23/10/2026): juro do aUSDT entre o review e a quitacao (28,723036 -> 28,727746, MCP).  // +19,39657 qty e +19,40 invested, e logo -19,3965 qty e -19,40 invested (16/10/2026, lancado em 23/10) = liquido +0,00007 qty, invested inalterado. APORTE SEMANAL de R$ 100,00 @ 5,1555 (par USDT/BRL, 16:32:30, taxa ZERO) que 2 minutos depois virou BTC. Explica o caixa da OKX ter ficado parado em 49,32 de 16/10 a 23/10: entrou e saiu no mesmo dia.  // +1,015221 (23/10/2026): juro do aUSDT desde 16/10 (27,707815 -> 28,723036, MCP), custo zero.  // +19,67667291 qty e +19,68 invested, e logo -19,6766 qty e -19,68 invested (23/10/2026) = liquido +0,0000451 qty, invested inalterado. APORTE SEMANAL de R$ 100,00 convertidos @ 5,0822 (par USDT/BRL, 16:06:21, taxa ZERO) que 44 segundos depois virou BTC. O aporte entra em `contributions`; a compra de BTC e so a rotacao seguinte. A sobra de 0,0000451 USDT e arredondamento. Caixa da OKX: 49,46 -> 49,46.  // +1,057815 (16/10/2026): juro do aUSDT desde 09/10 (26,65 -> 27,707815, MCP), custo zero.  // +9,86463 qty e +9,86 invested, e logo -9,86 qty e invested (09/10/2026) = liquido +0,00463 qty, invested inalterado. APORTE SEMANAL de R$ 50,00 convertidos @ 5,0686 (par USDT/BRL, 13:49:47, taxa ZERO) que 4 minutos depois virou BTC. O aporte entra em `contributions`; a compra de BTC e so a rotacao seguinte. A sobra de 0,00463 USDT (meio centavo) fica no caixa com custo ~0 — arredondamento, nao vale perseguir. Caixa da OKX: 49,46 -> 49,46.  // +1,422459 (09/10/2026): juro do aUSDT desde 02/10 (25,227541 -> 26,65, print), custo zero.  // -81,63 qty e invested (08/10/2026): compras de BTC (38,88) e SOL (42,75) na OKX. ROTACAO — o custo migra para cada token, o TOTAL_INVESTED nao muda. USDT na corretora: 131,09 -> 49,46.  // -40,49 qty e invested (07/10/2026): compra de 0,0004855 BTC na OKX. ROTACAO — o custo migra para o BTC. USDT na corretora: 171,58 -> 131,09.  // -42,48 qty e invested (07/10/2026): compra de 0,365138 SOL na OKX. ROTACAO — o custo migra para o SOL. USDT na corretora: 214,06 -> 171,58 (o resto segue como caixa).  // -50 qty e -50 invested (07/10/2026): os 50 USDT que sobravam na carteira EVM (saque da AAVE de 15/09) compraram 0,02 ETH. ROTACAO — o custo migra para o ETH. Conferencia antes da operacao: USDT fora da AAVE 264,06 = OKX 134,98 + carteira ~50 + aporte de 05/10 79,04 (4 centavos de arredondamento) — confirma a reconstrucao feita em 02/10 e a fala do Lucas ("esse USDT foi aquele mesmo que tirei da AAVE").  // +79,03794294 qty e +79,12 invested (05/10/2026): APORTE DE VERDADE — R$ 400,00 convertidos em USDT na OKX @ 5,0558 (ordem 398...010, 09:51). Bruto 79,11706 - taxa 0,07911706 (0,1%) = 79,03794294 liquido. O invested leva o BRUTO (US$ 79,12, o que saiu do bolso); a diferenca de 8 centavos e a taxa, custo real.  // qty +0,528182 e invested -0,02 (02/10/2026): juro do aUSDT desde 29/09 (24,699359 -> 25,227541, MCP) e as compras de BTC de 28/09 custaram US$ 50,00 (OKX), nao 49,98 — 2 centavos a mais migram para o BTC.  // -49,98 (29/09/2026): os 50 USDT da ordem limite viraram BTC em 28/09 (rotacao; custo migra para o BTC) e +0,713205 de juro do aUSDT desde 25/09 (23,986154 -> 24,699359, MCP).  -50 (26/09/2026): 50 dos 100 USDT sacados da AAVE em 15/09 viraram ETH em 24/09 — ROTACAO, nao aporte (o custo migra para o ETH, total investido nao muda). Sobram 50 USDT em ordem limite, nao acionada.  2003,309704->2004,887432 (25/09/2026): +1,577728 de juro do aUSDT desde 18/09 (22,408426 -> 23,986154, MCP).  2003,268354->2003,309704 (18/09, apos o deposito): juro do aUSDT 22,367076 -> 22,408426 (MCP).  2002,77816->2003,268354 (18/09): +0,490194 USDT de juro do aUSDT desde 16/09 (21,876882 -> 22,367076, MCP), custo zero
    // USDS 300 -> 304.66 em 04/09/2026: o holding estava ABAIXO do supply da Kamino
    // (304,66), o que viola o invariante de que holdings incluem o colateral — o piso
    // do holding e sempre o supply. A diferenca e yield acumulado que o CoinGecko nunca
    // acompanhou (nao ha USDS em carteira desde o swap de 17,44514 em 27/08). Entra a
    // CUSTO ZERO, entao `invested` fica em 300 — juro e renda, nao aporte. Mesmo
    // tratamento dado ao SOL e ao proprio USDS na reconciliacao de 15/07/2026.
    // ✅ Mesma confirmacao do SOL (Lucas, 05/09/2026): e yield, custo zero, e ele espelha
    // no CoinGecko como 'transferencia de entrada'. NAO puxar de volta para 300.
    { ticker:'GHO',  cgId:'gho',             qty:0,        invested:  0.00   },  // ⚡ ZERADO em 20/11/2026: as tres ordens executaram e os 250 GHO viraram ETH. O custo migrou inteiro para o `holdings.ETH`; TOTAL_INVESTED nao muda. Linha mantida em zero pelo historico — a divida de 450 GHO na AAVE continua, e qualquer borrow novo volta a popular aqui. // ⚡ 150 -> 100 (20/11/2026, ~15:50): mais uma ordem executou e levou 50. O custo MIGROU para o ETH, por isso o TOTAL_INVESTED nao muda. // ⚡ ENTRADA NOVA (20/11/2026): os 150 GHO que SOBRARAM do borrow de 250 e ainda nao viraram cripto. Ele deixou **ordens limite na Uniswap** com eles; como ordem limite da Uniswap e assinada OFF-CHAIN, o token continua na carteira ate executar — conferido on-chain: `balanceOf` = 150,000000 exatos. ⚠️ PRECISA ESTAR AQUI: a divida de 250 ja esta em `debt.aave`, entao nao contar o ativo correspondente derrubaria o patrimonio em 150 sem motivo. `invested` 150 = face value; quando as ordens executarem, o custo MIGRA para o token comprado e o TOTAL_INVESTED nao muda (mesma mecanica de 12/11 e 15/11). ⚠️ NAO entra no CoinGecko: GHO emprestado nunca foi lancado la, e quando virar ETH a compra entra direto.
    { ticker:'USDC', cgId:'usd-coin',        qty:0,        invested:  0.00   },  // ⚡ ZERADO em 25/11/2026: os 50,0001 viraram SOL (ver `holdings.SOL`). O custo migrou junto, entao o TOTAL_INVESTED nao muda. Linha mantida em zero pelo historico. // ⚡ 50,0001 (20/11/2026): metade do borrow de 100 USDC da Kamino que ainda nao virou SOL — esta parada na carteira Solana (lido on-chain). Mesma logica do GHO acima: a divida ja conta, o ativo tambem precisa. Era 0 desde o fechamento da pool em 10/11.  // ⚡ 24,00 -> 0 (10/11/2026, a noite): os USDC de taxa da pool viraram 0,011432769746369797 ETH @ 2.099,23 no mesmo dia em que entraram (tx 0x934c...2769), exatamente como ele anunciou de manha. ROTACAO DE CUSTO ZERO: o invested era 0 e continua 0 no ETH - o ganho da pool ja esta contado no patrimonio pela qty, criar custo aqui o apagaria. ⚠ No CoinGecko esses 0,0114 ETH entram como TRANSFERENCIA DE ENTRADA a custo zero, NAO como compra. Linha mantida em zero para guardar o historico; se nunca mais houver USDC, pode sair.  // ⚡ ENTRADA NOVA (10/11/2026): os 24,00 USDC de TAXA da pool ETH/USDC v4, recebidos na tx de fechamento. Entra a CUSTO ZERO - e yield, nao compra (mesma regra do aToken que cresce sozinho e da fee de pool em ETH). Esta na carteira EVM aguardando: ele vai COMPRAR ETH com eles (vou pegar as taxas em USDC e vou comprar ETH que esta em um ponto bom de entrada). Quando a ordem bater sera ROTACAO DE CUSTO ZERO - o ETH entra como transferencia de entrada no CoinGecko, nao como compra, e o invested do ETH NAO sobe. ⚠ NAO entra no cgMirror: ele nao vai lancar USDC la, vai lancar direto o ETH que vier. Os 2,35 USDC de REWARD do print NAO estao aqui (claim separado, nao vieram na tx).
    { ticker:'USDS', cgId:'usds',            qty:0,        invested:0        }  // 305,46->0 e invested 300->0 (02/10): posicao de USDS ENCERRADA no repay da Kamino. ROTACAO, nao aporte. Extrato da carteira Solana (02/10), em ordem: resgate do reward +1,59364 USDS -> troca de 307,051 USDS por 307,05707 USDC (1:1 no PRECO — o custo veio como taxa a parte, abaixo, nao como slippage) -> envio de 4,91291 USDC para BjQh...kA7X -> repay de 302,14416 USDC na Kamino. Confere: 305,46 (supply) + 1,59364 (reward) = 307,05364 trocados, e 307,05707 - 4,91291 = 302,14416 = o repay exato. ⚠️ PYUSD 0,07 e KMNO 6,38 seguem CLAIMABLE no print pos-repay — NAO foram convertidos. ✅ Os 4,91291 USDC (e 0,00137 SOL no 2o repay) para BjQh...kA7X foram TAXA do protocolo usado no swap (Lucas, 02/10) — custo real, ~1,6% do valor trocado; ja refletido (nao e ativo).
    // 2o REPAY no mesmo dia (02/10), pago com KMNO: recebeu +164,51055 KMNO do stake
    // (Ar48...V5c6), somou ao saldo/rewards e trocou 255,21922 KMNO por 10,09033 USDC;
    // repagou 10,09043 na Kamino (os 0,0001 de diferenca sao o dust de USDC do address
    // poisoning, que estava parado na carteira e acabou entrando no repay). Divida
    // 465,07 -> 454,97957. O KMNO NUNCA esteve contabilizado no site (rewards nao lancados),
    // entao essa conversao e GANHO: o passivo cai 10,09 sem nenhum ativo do site sair.
    // Tambem saiu -0,00137 SOL (gas, ~US$ 0,16) — fora da contabilidade como o resto do gas.
    // Rewards da Kamino depois disso: KMNO ZERADO, sobra PYUSD US$ 0,07.  // 305,05->305,46 (02/10): supply da Kamino, yield custo zero.  // 304,86->305,05 (18/09): supply da Kamino, yield custo zero.  304,69->304,86 (11/09): supply da Kamino, yield custo zero.  // 304,66->304,69: acompanha o supply da Kamino (print 05/09). Yield puro, custo zero.
  ],

  // View do lending (NÃO aditivo ao total de holdings).
  defi: {
    aave: {
      // Print 05/09/2026 (Position Details): ETH 2,22 deposited @2,16% earnings 0,01 ETH ($36,56)
      // · USDT 2,02 mil @3,90% earnings 19,65 USDT · USDC borrow 762,40 @1,96% (era 4,65%!)
      // fees paid 14,40 USDC · Borrowing Power livre $5.341,59 · colateral ponderado $6.104,00.
      // Quantidades = principal + earnings (metodologia 22/08): WETH 2,2104+0,014893=2,2253
      // (36,56 / 2.454,82) · USDT 1.993,92+19,65=2.013,57. O borrow confere sozinho:
      // 762,40 - 748 (principal) = 14,40 = exatamente o 'fees paid' do print. Sem deposito
      // nem reemprestimo no periodo -> principals INALTERADOS.
      // Refresh 11/09/2026 — print Position Details + MCP (get_position_items), EXATO:
      //   WETH 2,225494100 = principal 2,209740095 + juro 0,015754006 @1,78%
      //   USDT 2016,818486 = principal 1995,900978 + juro 20,917508 @3,21%
      //   USDC borrow 763,052538 = principal 748 + juro 15,052538 @5,63% (net; a taxa
      //   base do item veio 6,44%) — era 1,96% em 05/09, TRIPLICOU na semana.
      //   Deposited $7.672 · Borrowing Power $6.266,59 · HF 8,2135 (MCP).
      //   Os tres principals conferem na casa decimal com o bloco `principals`. Sem
      //   deposito/saque/reemprestimo -> principals INALTERADOS.
      supply: { WETH:{ qty:3.097776, apy:0.0133 }, USDT:{ qty:0, apy:0 } },   // MCP 11/12/2026 apos o deposito de 0,075 ETH (16:55, block 26609206): balance 3,096941689632690497 = principal 3,069959342722521912 + juro 0,026982346910168585; APY 1,4377%. // print 04/12/2026 (API bloqueada nesta sessao): Deposits US$ 4.607,62 - APY 1,32% -> 1,28% - Ether 3,0206 ETH - earnings 0,0256 ETH (US$ 39,11) - CF 84%. Derivado pelo metodo da regra 13: oraculo = (4.607,62 - 39,11) / principal 2,994959 = 1.525,40; juro = 39,11/1.525,40 = 0,025639182; supply = 3,020599 contra os 3,0206 do print. ✅ FECHA EM TRES CONFERENCIAS: colateral 3,020599 x 1.525,40 = US$ 4.607,62 exato; borrowing power x0,84 - 451,05 = US$ 3.419 contra os 'US$ 3,42K' do print; HF 8,58. Principal INALTERADO (sem deposito nem saque desde 28/11).   // print 28/11/2026 (sem MCP nem API nesta sessao - rede bloqueada pelo proxy): DEPOSITO DE 0,19 ETH as 9:39 (block 26513785, valor US$ 312,75, taxa de rede US$ 0,05). O principal sobe 0,19 (ver `principals`) - deposito NAO e rendimento, bug de 14/08. Derivado do print: oraculo = (deposits 4.970,96 - earnings 41,14) / principal 2,994959 = 1.646,039, e o proprio print do deposito confirma (312,75/0,19 = 1.646,053); juro = 41,14/1.646,039 = 0,024993332 ETH, que bate com os 0,025 do campo earnings; supply = 2,994959 + 0,024993 = 3,019953 contra os 3,0199 do print. ✅ FECHA EM TRES CONFERENCIAS INDEPENDENTES: colateral 3,019953 x 1.646,039 = US$ 4.970,96 exato; borrowing power 4.970,96 x 0,84 - 450,61 = US$ 3.725 contra os 'US$ 3,73K' do print; HF = colateral x CF / divida = 9,27. APY do supply 1,5492% -> 1,32%.   // MCP 20/11/2026: balance 2.829122391276901372 = principal 2,804959342722521912 + 0,02416304855437946 de juro @1,5492%. Principal INALTERADO (o ETH comprado hoje ficou na carteira). ⚠️ O COLATERAL DESABOU POR PRECO: US$ 5.194,58 em 15/11 -> **US$ 4.687,08** hoje, -9,8% em cinco dias, com a mesma quantidade de ETH.   // MCP 15/11/2026: balance 2.828463360556472492 = principal 2,804959342722521912 + 0,02350401783395058 de juro @1,6489%. Principal INALTERADO (sem deposito/saque desde 12/11); o ETH comprado hoje ficou na carteira, nao foi para o colateral. Colateral caiu para US$ 5.194,58 so por preco (ETH -8,4% em tres dias).   // ⚡ DEPOSITO 12/11/2026 14:16 (block 26400300, taxa de rede US$ 0,19): **+0,45 ETH** (US$ 900,50) para o looping. MUITO alem dos 0,0499 comprados de manha — ele mandou junto o ETH que ja estava parado na carteira. MCP pos-deposito: balance 2.828123649040066947 = principal 2,804959342722521912 + 0,023164306317545035 de juro @1,563%. ✅ O principal subiu **0,45 exatos** (2,354959342722521912 -> 2,804959342722521912), conferido na casa decimal — era o risco do bug de 14/08/2026 e nao aconteceu. Sobram ~0,0289 ETH na carteira fora da AAVE.   // MCP 12/11/2026 (antes do deposito): balance 2.378123236501143176 = principal 2,354959342722521912 + 0,023163893778621264 de juro @1,5627%. Principal INALTERADO desde 04/11 (sem deposito/saque ate este ponto). O juro cresceu 0,000639236501143 desde o print de 06/11 e foi para o holding por DELTA (regra 4). ✅ Confirma a derivacao feita no print de 06/11: o 0,022523655 derivado bateu com o MCP dentro de 1e-6. ⏳ ELE AVISOU QUE VAI DEPOSITAR os ~0,0499 ETH comprados para fazer looping — quando confirmar, supply E `principals.aave.WETH` sobem juntos; sem subir o principal, o deposito aparece como juro ganho (bug de 14/08/2026).   // print 06/11/2026 (sem MCP da Aave nesta sessao): Your Deposits US$ 5.312,58 · Net Deposit APY 1,71% · Ether 2,3775 ETH @1,71% · earnings 0,0225 ETH (US$ 50,33) · CF 84%. Qty derivada como em 31/10 (o card arredonda): (5.312,58 - 50,33) / 2,354959342722521912 da o preco do oraculo US$ 2.234,54; 50,33/2.234,54 = 0,022523655 de juro; principal + isso = 2,377483 — o print mostra 2,3775 ✓. Principal INALTERADO (sem deposito/saque na semana). APY estavel em 1,71%. ⚠ CONFERIR 0,022523655 contra o MCP no proximo review (derivado do print, 1-2 casas a menos de precisao).   // ⚡ DEPOSITO 04/11/2026 09:44 (block 26341531, taxa de rede US$ 0,08): +0,0652 ETH (US$ 151,15) — 'dos US$ 200 em ETH que eu tinha na carteira, coloquei 75% na AAVE'. MCP pos-deposito: balance 2.377269240295902472 = principal 2.354959342722521912 + 0,02230989757338056 de juro @1,7123% (o print mostra 1,71% ✓). O principal subiu 0,065219247988936186 = o deposito, conferido na casa decimal. APY caiu de 2,43% para 1,71%.   // print 31/10/2026 (sem MCP da Aave nesta sessao): Your Deposits US$ 5.192,34 · Net Deposit APY 2,43% · Ether 2,3116 ETH @2,43% · earnings 0,0219 ETH (US$ 49,15) · CF 84%. Qty derivada do principal + earnings (o card arredonda): 2,289740094733585726 + 49,15/2.246,19 = 2,311621502. ⚠️ O CF subiu 83% -> 84% e o APY do supply de WETH subiu 1,59% -> 2,43% (+53% em dois dias). SEM DIVIDA e sem USDT no colateral: o print nao mostra secao de emprestimo, so 'Borrowing Opportunities' — consistente com borrow 0 desde a quitacao de 23/10.  // ⚡ MCP 29/10/2026 (17:12 UTC, tx 0x73ed6dae...1a04): SACOU TODO O USDT — 755,119968 (principal 725,900978 + 29,218990 de juro, bate com o print). O item de USDT sumiu do `get_position_items`: so resta WETH 2.311232174632745104 = principal 2,289740094733585726 + 0,021492079899159378 de juro @1,5867%. 🔸 O supply do USDT marcava 13,11% de APY na hora do saque (era 3,23% em 24/10) — ele abriu mao disso pela pool de 72% (ver `uniswapV3`). Colateral agora e SO WETH; sem divida, nao ha HF.   // MCP 24/10/2026 (14:41 UTC, tx 0xf25c...ec00): SAQUE DE 200 USDT do supply -> principal 925,900978 -> 725,900978 (MCP confere na casa decimal, -200 exatos). USDT 754,692126 = 725,900978 + 28,791148 de juro @3,2339%. WETH intocado: 2,310702073288126125 = principal 2,289740094733585726 + 0,020961978554540399 de juro @1,6392%. Sem divida (HF null). Os 200 USDT NAO saem do portfolio — foram para a carteira e estao reservados em 2 ordens limite de compra de ETH na Uniswap (ver stables.USDT).   // MCP 23/10/2026 POS-QUITACAO (17:19): sacou 770 USDT do supply -> principal 1.695,900978 -> 925,900978. WETH intocado (principal 2,289740094733585726 + 0,020882033267722674 de juro).   // MCP 23/10/2026: WETH 2,289740094733585726 + 0,020878497926142669 @1,67% · USDT 1695,900978 + 28,723036 @3,22% (principals BATEM na casa decimal — sem movimentacao na semana).   // MCP 16/10/2026: WETH 2,28974 + 0,020084 @1,65% · USDT 1695,900978 + 27,707815 @3,00% (principals inalterados — sem movimentacao).   // print 09/10/2026: principal + earnings (WETH 2,28974 + 0,019384 [$48,25 / $2.489,20]; USDT 1695,900978 + 26,65). Sem movimentacao -> principals inalterados.   // MCP 02/10/2026 (principals conferem, sem movimentacao na AAVE desde o deposito de 0,08 ETH em 18/09)
      borrow: { GHO:{ qty:451.907620, apy:0.0408 }, USDC:{ qty:0, apy:0 } },   // MCP 11/12/2026: balance 451,459262305 GHO, juro 2,033937 (= fees paid 2,03 do print); APY net 5,03% do print (5,0275% MCP, base 4,0779%). // print 04/12/2026: Borrowed US$ 451,05 - Borrow APY 6,07% -> 7,46% - Fees Paid 1,62 GHO. Principal INALTERADO em 450: o juro desta divida e 451,05 - 450 = 1,05, e o 'Fees Paid' confirma por fora (1,62 lifetime - 0,574675 do ciclo anterior = 1,045325). ⚠️ TERCEIRA ALTA SEGUIDA: 4,01% (20/11) -> 6,07% (28/11) -> 7,46% hoje. A 7,46% os 450 custam US$ 34/ano contra um colateral em ETH que rende 1,28%. A regra de 11/09 (reavaliar acima de 5% por duas semanas) ja estourou ha tempo - ponto levantado no caderno, decisao dele.   // print 28/11/2026: Borrowed US$ 450,61 - Borrow APY 6,07% - Fees Paid 1,18 GHO. 🔹 Principal INALTERADO em 450: o juro acumulado desta divida e 450,61 - 450 = 0,61, e o campo 'Fees Paid' confirma POR FORA - os 1,18 sao LIFETIME do GHO; menos os 0,574675 do ciclo anterior da 0,605325, que arredonda nos mesmos 0,61. ⚠️ A TAXA SUBIU FORTE: 4,01% em 20/11 -> 6,07% hoje (+2,06 p.p. em oito dias). A 6,07% os 450 custam US$ 27/ano, e o colateral e ETH, que nao rende nada perto disso. A regra de 11/09 manda reavaliar se passar de duas semanas acima de 5% - ja passou; o ponto esta levantado no caderno, a decisao e dele.   // ⚡ TERCEIRO BORROW, o maior: **250,00 GHO** em 20/11/2026 12:29 (block 26457209, taxa de rede US$ 3,90). Divida da AAVE vai a 450. Nas palavras dele: o dolar a R$ 6,00 esta alto demais para aportar fiat esta semana, entao compra com o borrow e espera o cambio. APY 4,01% no print e `netBorrowApyPct` 4,0137% no MCP (o `apyPct` do item marca 3,1933%, taxa base). Juro acumulado: 0,146268 GHO.   // ⚡ SEGUNDO BORROW de 100,00 GHO em 15/11/2026 08:31 (block 26420119, taxa de rede US$ 0,17) — divida vai a 200. APY 4,03% no print, `netBorrowApyPct` 4,0312% no MCP (o `apyPct` do item marca 3,2208%, taxa base). Juro acumulado desde 12/11: 0,034164 GHO em ~2,9 dias, consistente com 4% a.a. sobre 100 + algumas horas sobre 200.   // ⚡ DIVIDA REABERTA em 12/11/2026 10:43 (block 26399237, taxa de rede US$ 0,25): BORROW DE 100,00 GHO na posicao Main, 20 dias depois da quitacao. Nas palavras dele: 'nessa queda de hoje, aproveitei pra comecar os emprestimos'. ⚠️ ELE DISSE 'borrow de USDC' NO CHAT MAS O PRINT E O ON-CHAIN DIZEM **GHO** — conferido antes de lancar; nao e USDC. (Ja houve GHO aqui antes: era a divida de 01/04 a 10/04/2026, refinanciada para USDC naquela data.) APY: o print mostra 4,06% e o MCP confirma `netBorrowApyPct` 4,0736%; o `apyPct` do item marca 3,2886% (taxa base) — gravado o que ele ve e o que de fato custa. ⚠️ ARMADILHA DO MCP NESTE ITEM, NAO REPETIR: o campo `principal` vem 99,425324871915749659, que e o SCALED balance (dividido pelo indice do mercado), nao o nominal. O nominal tomado hoje foi 100,00 exatos, e o juro real de ~3h e 0,0016 (bate com 4% a.a.). Gravar 99,42 em `principals` faria o site mostrar 0,58 GHO de 'juro' que nunca existiu. Para WETH/USDT o `principal` do MCP bate com o nominal porque aquelas posicoes nasceram junto com o mercado V4 (indice ~1); o GHO nao.   // ⚡ DIVIDA DA AAVE QUITADA em 23/10/2026 17:19 (block 26257675): repay de 768,40 USDC, taxa de borrow 5,11% na hora. MCP confirma totalDebtUsd 0 e healthFactor null. Sequencia: withdraw 770 USDT (tx 0xc150...5250) -> approve 1inch -> swap 770 USDT por 769,14 USDC (tx 0x5709...7846, slippage 0,11%) -> multicall repay (tx 0x6ae9...6e17). Sobraram 0,74 USDC na carteira, FORA da contabilidade (mesma regra do BABY e do gas).   // MCP 23/10/2026: 748 + 20,395695 de juro (fees paid do print confere). APY 6,12% = 'Borrow APY' do print (net); base 5,05% no MCP, netBorrowApy 6,10%. CEDEU de 8,79% para 6,12% — o alerta de quitar perde forca.   // MCP 16/10/2026: 748 + 19,459613 de juro. APY 8,79% = 'Borrow APY' do print (net; base 6,77% no print / 7,12% no MCP, netBorrowApy MCP 8,54%) — mais que dobrou desde 09/10 (3,44%).   // print 09/10/2026: 748 + 18,57 fees paid = 766,57 (confere o principal) @3,44%.   // MCP 02/10/2026: netBorrowApy 3,04% (base 4,13%) — a taxa oscila muito no dia
      // ══ HEALTH FACTOR — FORMULA DEFINITIVA (resolvido 09/09/2026 via MCP da Aave) ══
      //
      //   HF = Borrowing Power / divida = SOMA(colateral_i x CF_i) / divida
      //
      // Onde CF = Collateral Factor por ativo: WETH 83% · USDT 78%.
      // Conferido contra o `get_user_summary`/`get_user_positions` do mcp.aave.com em
      // 09/09/2026, que devolve os campos oficiais:
      //   maxBorrowingPowerUsd 6.167,641 / totalDebtUsd 762,7573 = healthFactor 8,0860 ✓
      //   averageCollateralFactorPct 81,6653 — e os CFs individuais batem:
      //   (5.538,77 x 0,83) + (2.013,57 x 0,78) = 6.167,76 -> 81,67% do colateral bruto ✓
      //
      // ⚠️ NAO usar `Collateral / Borrow` cru: superestima o HF (aqui daria 9,90 em vez de
      //    8,09). So coincide quando o numero de "Collateral" do print JA vem ponderado pelo
      //    CF — o que acontece em alguns cards da Aave e foi a origem da confusao historica.
      //
      // HISTORICO DA DIVERGENCIA (encerrado — nao reabrir): circularam 6,04 / 6,12 / 5,00 /
      // 7,25 em momentos diferentes. Nenhum era "outra formula": eram SNAPSHOTS DEFASADOS,
      // tirados com precos e colaterais diferentes, alguns com a formula crua por cima. O HF
      // se move com o preco do ETH, entao QUALQUER valor gravado aqui envelhece em horas.
      // O campo abaixo e SO FALLBACK — as paginas buscam o HF ao vivo e e esse que vale.
      // ── PRINT "POSITION DETAILS" DA AAVE (22/08/2026) — dados exatos ─────
      //   WETH: deposited 2,16 (exato 2,1629) · APY 2,21% · earnings 0,01 ETH
      //         ($32,07 = 0,0132 ETH) · CF 83%
      //   USDT: deposited "1,60 mil" (ARREDONDADO) · APY 3,10% · earnings 17,19 · CF 78%
      //   USDC borrow: 760,93 · APY 4,92% · fees paid 12,93
      //   Borrowing Power $4.849,44 · Borrowed $761,00
      //
      //   ⚠️ USDT: o card arredonda para "1,60 mil", e o data.js vinha gravando 1600.
      //   O valor real sai do principal: 1.587,65 + 17,19 de earnings = 1.604,84
      //   (que de fato arredonda para "1,60 mil"). Corrigido — estava $4,84 a menos.
      //   O principal 1.587,65 fica CONFIRMADO por esta conta, não muda.
      //   O mesmo cruzamento valida o WETH: principal 2,15 + 0,0132 de earnings
      //   = 2,1632, contra os 2,1629 informados. Bate.
      //
      //   HF 7,37 = (borrowing power 4.849,44 + borrowed 761,00) / 761,00 — o
      //   numerador é o colateral JÁ PONDERADO pelo CF de cada ativo, que é o que
      //   a Aave usa. Substitui o 6,04 de 15/08.
      // ── SUPPLY EXATO DO aWETH (22/08/2026) ────────────────────────────────
      // 2.1629 (antes 2.16, arredondado do card). Com o exato, a decomposição do
      // ETH fecha:  CoinGecko 2,25752 − AAVE 2,1629 = 0,09462 em carteira.
      // Juros retidos = supply − principal = 2,1629 − 2,15 = 0,0129 ETH (~$31).
      // ── PENDENCIA DO ETH: RESOLVIDA EM 04/09/2026 (varredura on-chain) ──────
      // Durante semanas ficou aberta a duvida de quanto ETH estava FORA da AAVE.
      // Havia tres contagens divergentes de 22/08: 0,06595 (screenshots, que entrou
      // no livro), 0,09462 (implicito CoinGecko-AAVE) e 0,13100 (soma manual). A nota
      // antiga dizia que faltavam 0,03638 ETH (~$88) — e o numero estava errado duas
      // vezes: era calculado contra 0,09462, que nao e o que o livro usa; se a soma
      // manual estivesse certa, o que faltaria seria 0,06505.
      //
      // `scripts/eth-sweep.js` (Action `eth-sweep.yml`, workflow_dispatch) leu as 4
      // carteiras EVM em 4 redes, nativo + WETH. Resultado de 04/09/2026:
      //     ethereum 0,005632 · base 0,000019 · arbitrum 0,000364 · optimism 0,000011
      //     TOTAL FORA DA AAVE = 0,006026 ETH
      // O livro esperava holding 2,23062 - supply AAVE 2,2252 = 0,005420.
      // Diferenca 0,000606 ETH (~$1,49) => O LIVRO ESTAVA CERTO. Nao ha 0,036 nem
      // 0,065 em lugar nenhum; a soma manual de 0,131 quase certamente contou duas
      // vezes o aWETH da AAVE ou o Yearn. Nada a lancar.
      //
      // O QUE A VARREDURA NAO COBRE (residuo conhecido, deixado fora de proposito):
      //   · Yearn V3 0,0018 — e vault token (yvWETH), nao WETH na carteira
      //   · Robinhood Chain — sem RPC publico confiavel (ver CLAUDE.md)
      // Somando o Yearn, o holding estaria ~0,0024 ETH (~$5,90) subestimado. Fica
      // fora pelo mesmo criterio dos 0,04996 SOL de gas que o Lucas decidiu ignorar
      // em 15/07/2026 ($3,88) — mesma ordem de grandeza, nao vale o ruido.
      //
      // ⚠️ A MARGEM E APERTADA: holding - supply caiu de 0,09462 (22/08) para 0,00542.
      // Como o supply da AAVE cresce sozinho com juros, em poucas semanas o holding
      // fica ABAIXO do supply e viola o invariante (foi o que acabou de acontecer com
      // o USDS). Quando isso acontecer, rodar a Action `eth-sweep` de novo e subir o
      // holding para supply + total da varredura, a custo zero.
      // ✅ 11/09/2026: a partir de agora o juro do aWETH entra no holding (custo zero,
      // pendente no cgMirror) — o holding acompanha o supply e a margem deixa de encolher.
      healthFactor: 8.64   // MCP 11/12/2026: 8,3286 (colateral 4.476,22 x 84% / 451,46).   // FALLBACK (as paginas buscam ao vivo; e o ao vivo que vale). print 04/12/2026: colateral 4.607,62 x CF 84% / divida 451,05 = 8,58. Caiu de 9,27 porque a divida subiu 0,44 e o ETH caiu ~8% na semana.   // MCP 20/11/2026: 8,746371749193699429. Caiu de 21,81 pelos MESMOS DOIS motivos de 15/11, agora mais fortes: a divida mais que dobrou (200 -> 450) **e** o colateral caiu 9,8% por preco (5.195 -> 4.687). Em cinco dias o HF foi a 40% do que era. maxBorrowingPower US$ 3.937,15, usados US$ 450,15 (11,4%). Formula definitiva (09/09): 3.937,15 / 450,15 = 8,75 ✓. 🔹 Ainda ha folga grande, mas a trajetoria importa: 47,54 (12/11) -> 21,81 (15/11) -> 8,75 (20/11).   // MCP 15/11/2026: 21,813493105097367653. Caiu de 47,54 por DOIS motivos somados — a divida dobrou (100 -> 200) e o colateral encolheu com a queda do ETH (5.659 -> 5.195). maxBorrowingPower US$ 4.363,44, usados US$ 200,03 (4,6%). Formula definitiva (09/09): 4.363,44 / 200,03 = 21,81 ✓.   // MCP 12/11/2026 POS-DEPOSITO: 47,538269054734427721. O deposito de 0,45 ETH subiu o colateral para US$ 5.659,41 contra os mesmos US$ 100,00 de divida. maxBorrowingPower US$ 4.753,91, restam US$ 4.653,90 (so 2,1% usado). Formula definitiva (09/09): 4.753,91 / 100,00 = 47,54 ✓.   // MCP 12/11/2026 ANTES do deposito: 39,974176528082405589 com a divida nova de 100 GHO contra 4.758,91 de colateral. Folga enorme — maxBorrowingPower US$ 3.997,48 e so US$ 100,00 usados (2,5%), restam US$ 3.897,48. Average collateral factor 84%. Pela formula definitiva (09/09): 3.997,48 / 100,00 = 39,97 ✓. ⚠️ FALLBACK: as paginas buscam o HF ao vivo; este valor envelhece com o preco do ETH.   // ⚡ SEM DIVIDA desde 23/10/2026 -> HF nao existe (o MCP devolve null; `lendingSnapshot` ja trata com `aD > 0`). Borrowing power livre: US$ 5.334,89. Era 7,74 antes da quitacao.  // FALLBACK. MCP 23/10/2026: 7,7447 (colateral 7.272,31, divida 768,26, CF medio 81,82%).  // FALLBACK. MCP 16/10/2026: 7,9245 (print 7,87 as 03:00).  // FALLBACK. print 09/10/2026: (borrowing power disponivel 5.350 + emprestado 766) / 766. Antes: 8,47 (MCP 02/10/2026) — caiu com o ETH, nao com a divida.
    },
    kamino: {
      // Print 07/08/2026: SOL supply 24.46 @ 4.49% / USDS 303.83 @ 4.00% (rewards claimable
      // à parte: USDS $1.59, PYUSD $0.07, KMNO $3.24). Net APY 3.45% · juros ganhos
      // acumulados +$151.56. Supplied $2.11K (SOL $1.81K + USDS $303,83) · Borrowing $822,48.
      // Refresh 21/08/2026: SOL 24.51 @4.61% / USDS 304.29 @2.89% (crescimento por yield
      // composto, sem depósito novo) · borrow 824.58 USDC @6.34% · Net APY 3.46% · juros
      // acumulados (lifetime Kamino) +$155.61 · LTV 32.77% (caiu vs semana passada por causa
      // do rali de SOL, não por repagamento) · Liq.LTV 76.81%.
      // Print 27/08/2026: repay parcial de 63,348964 USDC (wallet) + supply de
      // 0,371763411 SOL. Debt $825,58 -> $762,23 · LTV 27,67% -> 25,22% ·
      // Collateral $2,98K -> $3,02K · Net APY 5,28% -> 5,30% · rewards claimable
      // a parte (nao lancados): USDS $1,59 · PYUSD $0,07 · KMNO $4,95.
      // Print 04/09/2026 (standup): so acrescimo de juros, sem deposito/saque/repay —
      // `principals.kamino` INALTERADO. Net Value $2,07K · Net APY 4,16% · Interest
      // Earned (lifetime) +$161,52 · Supplied $2,83K · Borrowing $763,20.
      // Rewards claimable a parte, NAO lancados: USDS $1,59 · PYUSD $0,07 · KMNO $3,96.
      // Print 05/09/2026: Supplied $2,86K (24,94 SOL @4,67% = $2,55K + 304,69 USDS @3,44%) ·
      // Borrowing $763,32 (763,40 USDC @5,44%) · Net Value $2,09K · Net APY 4,21% ·
      // Interest Earned lifetime +$161,85 · rewards claimable a parte (nao lancados):
      // USDS $1,59 · PYUSD $0,07 · KMNO $4,04.
      // Print 11/09/2026: Supplied $2,86K (24,95 SOL @4,04% + 304,86 USDS @3,31%) ·
      // Borrowing $764,07 (764,14 USDC @5,56%) · Net Value $2,10K · Net APY 3,39% ·
      // Interest Earned lifetime +$163,95 · LTV 26,68% · Liq.LTV 76,60%. So juros, sem
      // deposito/saque/repay -> principals.kamino INALTERADO. Rewards claimable a parte
      // (nao lancados): USDS $1,59 · PYUSD $0,07 · KMNO $4,10.
      supply: { SOL:{ qty:33.177247, apy:0.0340 }, USDS:{ qty:0, apy:0 } },   // prints 11/12/2026: 27,45 SOL @2,92% + 5,70825 SOL depositados (Add collateral) = 33,15825. // print 04/12/2026 (API bloqueada): Collateral 27,43 SOL - US$ 1.683,30 - APY 3,51% -> 2,99%. Principal INALTERADO; o crescimento e juro e foi para o holding por DELTA (regra 4). Tres caminhos independentes batem: colateral/preco 1.683,30/61,36 = 27,4332; divida/(liqPx x liqLtv) 559,97/(25,51x0,80) = 27,4387; divida/(ltv x preco) = 27,4301.   // print 28/11/2026 (API da Kamino bloqueada nesta sessao): Collateral 27,42 SOL - US$ 1.942,98 - APY 3,42% -> 3,51%. Principal INALTERADO (sem deposito nem saque desde 25/11); o crescimento e juro e foi para o holding por DELTA (regra 4). Juro retido vai a 1,551693 SOL. ⚠️ PRECISAO LIMITADA - SO 2 CASAS NO PRINT. Tres caminhos independentes: colateral/preco (1.942,98/70,86) = 27,41998; divida/(liqPx x liqLtv) (559,49/(25,51 x 0,80)) = 27,41523; divida/(ltv x preco) (559,49/(0,288 x 70,86)) = 27,41566. Banda [27,415; 27,421], entao o delta real esta entre +0,003 e +0,009. Adotado o 27,42 do proprio print; erro maximo ±0,005 SOL (±US$ 0,35). AJUSTAR no proximo review com a API respondendo.   // DEPOSITO de 0,740000000 SOL EXATOS em 25/11/2026 17:31:34 UTC (tx 63U9YA33, log da Kamino: 'DepositReserveLiquidityAndObligationCollateral ... amount 740000000'; 636829837 cSOL emitidos). Gas 0,000031544. Fecha dos dois lados: supply antes do deposito 26,6720932687703 (log) + 0,74 = 27,4120932687703, e a API devolve 27,412095254918183778 no mesmo slot. APY do supply 3,58% -> 3,42%.    // API Kamino 25/11/2026: 26,671822980924251286 SOL (US$ 1.770,64). Principal INALTERADO — sem deposito nem saque desde 20/11; o crescimento de 0,012477860 e so juro, e foi para o holding por DELTA (regra 4). O colateral caiu de US$ 1.811 para US$ 1.771 apenas por preco.   // ⚡ DEPOSITO 20/11/2026: +0,720005264 SOL (tx 4nYPQuRo, programa KLend), feito minutos depois da compra. API da Kamino: 26,659345121373223813 SOL = US$ 1.811,18. O principal subiu junto (ver `principals.kamino.SOL`) — sem isso o deposito apareceria como juro ganho, bug de 14/08. Juro retido vai a 1,531038 SOL (era 1,491698). APY caiu de 4,44% para 3,58%.   // print 06/11/2026: +0,007688327 de yield (custo zero) @4,44% (era 3,78%). O 25,90 do card tem 2 casas, mas DOIS cruzamentos independentes caem exatos nele: liq. price 457,86/(25,90×0,80) = US$ 22,10 ✓ e LTV 457,86/(25,90×90,07) = 19,63% ✓. Juro retido 1,491698 SOL (era 1,484010) — principal inalterado, sem deposito/saque.   // ✅ DEPOSITO CONFIRMADO por ele (04/11/2026): 25,13 + 0,762311673 = 25,892311673. O principal subiu junto (ver `principals.kamino.SOL`) — sem isso os 0,76 apareceriam como juro ganho. Juro retido continua 1,484010 SOL, igual ao de antes do deposito ✓. 🔸 A CARTEIRA SOLANA ZEROU (ele usou o Max): o holding volta a ser = supply da Kamino, como era antes de 07/10. Mesmo assim o yield segue entrando por DELTA (regra 4), nao por igualar — se ele comprar SOL fora de novo, igualar apagaria.   // ⏳ print 04/11/2026, ANTES do deposito: +0,01 de yield @3,78%. Ele estava depositando 0,762311673 SOL (sacados da OKX) na hora do print — o botao ainda estava carregando e as setas do card eram simulacao (Net Value 1,87K -> 1,94K · LTV 19,64% -> 19,06% · Collateral 2,33K -> 2,40K). QUANDO CONFIRMAR: supply -> 25,892311673 e `principals.kamino.SOL` -> 24,408301673 (23,645990 + 0,762311673). ⚠️ Se o principal nao subir junto, o deposito aparece como JURO GANHO — e o bug de 14/08/2026.   // print 31/10/2026: +0,03 SOL de yield (custo zero) @3,72% (era 4,05%). Supplied US$ 2,41K.  // print 23/10/2026: +0,02 SOL de yield (custo zero) @4,05%.   // print 09/10/2026: +0,02 SOL de yield (custo zero) @4,31%.   // print 02/10/2026 POS-REPAY; USDS 305,46->0 (posicao encerrada)
      borrow: { USDC:{ qty:561.48, apy:0.0548 }   /* print 11/12/2026: 560,82 USDC (US$ 560,73) @ 11,00% - borrow DOBROU de 5,43%; Net APY da obrigacao -1,69%, Net Interest +107,74 */    /* print 04/12/2026: Amount owed 560,10 USDC (US$ 559,97) - APY 5,74% -> 5,43%. Principal 478,599493 inalterado. Net value US$ 1.123,32, net APY 1,78%, net interest lifetime +US$ 107,49. */   /* print 28/11/2026: Amount owed 559,55 USDC (US$ 559,49) - APY 5,79% -> 5,74%. Principal 478,599493 inalterado; juro acumulado 80,950507 (era 80,715349 em 25/11: +0,235 em tres dias, coerente com 559,31 x 5,79% x 3/365 = 0,266). Net value US$ 1.383,49, net APY 2,61%, net interest lifetime +US$ 106,97. */   /* 25/11/2026 17:31: so juro (+0,009546). APY do borrow 5,36% -> 5,79% - subiu de novo. */   /* 25/11/2026: +0,398476 de juro acumulado desde 20/11, sem repay nem borrow novo. */   /* ⚡ +100 USDC emprestados em 20/11/2026 15:37 (print Kamino: 'SOL/BTC Pool', US$ 99,99 @ 0,99986895). Metade virou SOL no mesmo minuto, metade segue na carteira (ver stables.USDC). */ },   // print 06/11/2026: juro +0,13 @5,41% (era 5,65%) — cedeu pela quarta semana seguida (8,88 -> 6,06 -> 5,65 -> 5,41). Borrowing US$ 457,86 (USDC a 0,9998).   // print 04/11/2026: juro +0,26 (a tela nao traz o APY do borrow; mantido o 5,65% do print anterior ate a proxima leitura). Net APY 3,46%.   // print 31/10/2026: juro +0,85 @5,65% (era 6,06%) — cedeu pela terceira semana seguida (8,88 -> 6,06 -> 5,65).  // print 23/10/2026: juro +0,60 @6,06% (era 8,88%) — cedeu junto com a AAVE.   // print 16/10/2026: juro +0,60 @8,88% (era 5,98%).   // print 09/10/2026: juro +0,53 @5,98%.   // APYs do print final 02/10 (Borrowing 454,98 @5,93% · SOL 5,49%)   // 2o repay de 02/10: -10,09043 USDC, pagos com KMNO (stake + rewards) convertidos   // 767,21->465,07 (02/10): repay de 302,144161 USDC (print)
      ltv: 0.2968,   /* 11/12: 560,73 / (33,15825 x 56,17) apos o deposito; print antes do deposito 36,37% */  liqLtv: 0.8000   // print 04/12/2026: LTV 28,8% -> 33,27%, buffer 46,73%, auto-repay LTV 80%, preco de auto-repay US$ 25,51 com o SOL a US$ 61,36 (-58,42%). O LTV subiu sem a divida crescer quase nada: foi o SOL caindo de US$ 70,86 para US$ 61,36 (-13,4%) na semana.   // print 28/11/2026: LTV 29,64% -> 28,8%, buffer 51,2%, auto-repay LTV 80%. Preco de auto-repay US$ 25,51 com o SOL a US$ 70,86, ou seja -64%. O LTV caiu sem repay: so o preco do SOL subiu (US$ 68,84 em 25/11 -> US$ 70,86 hoje, +2,9%) contra uma divida que cresceu 0,24.   // 25/11/2026 apos o deposito: LTV 29,64% (API: 0,2963772033189279), colateral US$ 1.886,92 a SOL US$ 68,84. Era 31,58% antes do deposito. Liquidacao agora em US$ 25,50 = 559,314841854 / (27,412095254918183778 x 0,80), contra US$ 26,21 antes - 2,7% mais de folga.    // print 06/11/2026: LTV 19,63% (era 19,06%) · liq. US$ 22,10 (era 22,77) · Interest Earned lifetime +$183,10 · Net Value US$ 1,87K · Net APY 4,20% · Supplied US$ 2,33K. O LTV subiu e o preco de liquidacao caiu SEM divida nova — foi o SOL caindo (US$ 95,96 em 31/10 -> US$ 90,07 hoje). Rewards: KMNO US$ 5,54 (era 5,18) + PYUSD US$ 0,07, nao lancados.   // print 04/11/2026 (valor POS-deposito, que o card simulava: 19,64% -> 19,06%). Colateral US$ 2,40K · Net Value US$ 1,94K · Net APY 3,47%.   // print 04/11/2026: LTV 19,64% ANTES do deposito (vai para 19,06% quando os 0,762 entrarem). Colateral US$ 2,33K. Rewards: PYUSD US$ 0,07 claimable, nao lancado. 🔸 A tela agora se chama 'SOL/BTC Market' (antes era so o market principal) — os numeros batem com a nossa posicao (divida 457,82, supply 25,13), entao e a MESMA, so renomeada/reorganizada pela Kamino. Conferir no proximo print.   // print 31/10/2026: LTV 18,99% (era 17,52%) · liq. US$ 22,77 (a Kamino agora mostra o preco direto no card) · Interest Earned +$181,63 · Net APY 3,26% · rewards PYUSD 0,07 + KMNO 5,18 (nao lancados). O LTV subiu sem divida nova: foi o SOL caindo (US$ 100,46 em 24/10 -> US$ 95,96 hoje) encolhendo o colateral.  // print 23/10/2026: LTV 17,52% · liq. US$ 22,75 · Interest Earned +$178,91 · Net APY 3,62% · rewards PYUSD 0,07 + KMNO 6,82 (nao lancados).  // print 16/10/2026: LTV 17,14% · liq. US$ 22,74 · Interest Earned +$176,65 · Net APY 3,25% · rewards PYUSD 0,07 + KMNO 6,23 (nao lancados).  //   // print 09/10/2026: Liq.LTV SUBIU 75% -> 80% (parametro do mercado SOL/BTC da Kamino) -> SOL liquida em US$ 22,73. Interest Earned lifetime +$174,58 · Net APY 3,97%. Rewards: KMNO $5,59 + PYUSD $0,07 (nao lancados).
      //   // 02/10/2026, APOS OS DOIS REPAYS. O liqLtv 75,00% e do print pos-1o repay e nao muda com repay (o colateral e SOL puro — o USDS, que puxava a media para cima, saiu). Preco de liquidacao do SOL: US$ 24,24 (era 24,77 antes do 2o repay). LTV derivado com SOL a US$ 117,85; o print do 1o repay dava 15,80% com a divida em 465,07. Interest Earned lifetime +$171,79 · Net APY 5,45%.
    },
    uniswapV3: {
      // ⚡ POOL NOVA — 29/10/2026. O ciclo WETH/USDG (Robinhood) ja esta fechado e
      // registrado em `poolHistory` (3 linhas, 14/07 a 28/08); nada se perde aqui.
      pool:'ETH/USDC v4 (Dynamic · VolatilePairHook)', network:'Ethereum', status:'closed',
      capital:743.12, pooled:0, totalFees:46.46, uncollectedFees:0,
      il:57.61, pnl:-11.15, apr:-45.6, daysOpen:12, openDate:'2026-10-29', closeDate:'2026-11-10',
      rangeMin:2190.79, rangeMax:2347.75, poolApr:72.09, feeApr:190.2,
      // ⚡ FECHADA em 10/11/2026 (tx modifyLiquidities, Uniswap V4). O ETH perdeu o piso do
      // range (2.190,79) e, seguindo a REGRA DAS 24h do playbook dele, esperou um dia, viu que
      // nao voltava perto e desmontou com o mercado em 2.090,33. Palavras dele: esperei 24h
      // depois que a pool saiu do range, e desmontei como ela nao voltou proximo.
      //   A tx devolveu +0,3384 ETH e +24,00 USDC = posicao 685,51 (0,328 ETH, 100% convertida,
      //   0 USDC) + taxas 22,46 em ETH (0,011) e 24,00 em USDC. Gas 0,0001 ETH (US$ 0,18).
      //   Earnings do print 48,81 = 22,46 + 24,00 + 2,35 de rewards. ⚠ OS 2,35 USDC DE REWARD
      //   NAO VIERAM NA TX (claim separado) - nao lancados, somam aos rewards nao resgatados.
      //   Resultado: capital 743,12 - posicao de volta 685,51 = IL 57,61; taxas 46,46; liquido
      //   -11,15 em 12 dias (-1,5%). FEE APR REAL 190,2% a.a. contra 50,25% projetado no print
      //   de 06/11: a pool pagou taxa ALTA, so que o ETH caiu mais rapido do que ela compensava.
      // ✅ FUNCIONOU COMO PROJETADA: era POOL DE COMPRA - entrou 100% USDC e saiu 100% ETH,
      //   comprando a queda inteira entre 2.347,75 e 2.190,79. O IL aqui e o custo de ter
      //   comprado ETH na descida, que era a intencao; so quem le a pool como investimento em
      //   USD ve isso como perda.
      // 💰 O CUSTO MIGRA no fechamento: US$ 742,37 (os USDC efetivamente depositados) saem do
      //   invested do USDT e entram no do ETH - mesmo tratamento do ETH que virou pool em
      //   14/07/2026. TOTAL_INVESTED nao muda. A diferenca de 0,75 para o capital registrado
      //   (743,12, do print de abertura) e o USDC valendo 1,001 naquele instante: ruido.
      // ⚡ PAGINA DO PAR na Uniswap, NAO da posicao dele (ele fez questao de frisar isso em
      // 06/11/2026: "e o link do par da pool, nao da minha pool"). O 0x98... e o poolKey da v4
      // (32 bytes) e identifica o MERCADO ETH/USDC — e publico, igual a qualquer par. Por isso
      // pode ir em link publico no site: a politica de privacidade proibe endereco de carteira e
      // ID de posicao em URL, nao o id de um par. A posicao dele continua so em app.uniswap.org/positions.
      pairUrl:'https://app.uniswap.org/explore/pools/ethereum/0x98316e8405502774a5d0a0761276b5d26505a8195c1905169864008d5e7a3eea',
      // ── PRINT 06/11/2026 (8 dias de pool) — SEGUIU COMPRANDO A QUEDA ──────────
      // Position US$ 730,48 · IN RANGE · market 2.229,80 (range 2.190,79-2.347,75).
      // Composicao 74,39% ETH / 25,61% USDC = 0,243 ETH (US$ 543,38) + 187,10 USDC.
      // Em 31/10 estava 62,32% ETH; o ETH caiu de 2.248,51 para 2.229,80 e a pool
      // comprou mais 0,040 ETH. E o desenho funcionando: quanto mais cai, mais ETH.
      //
      // Earnings do painel US$ 47,47 — de novo TRES coisas, so duas entram aqui:
      //   fees ETH   US$ 22,54 (0,010 ETH)  47,48%  -> uncollectedFees
      //   fees USDC  US$ 22,59 (22,59 USDC) 47,58%  -> uncollectedFees
      //   rewards    US$  2,35 (2,35 USDC)   4,94%  -> NAO lancado (nao resgatado)
      // Fees = 22,54 + 22,59 = 45,13. Com os rewards daria 47,48 contra os 47,47 do
      // painel: 1 centavo de arredondamento. Os percentuais recalculados batem com os
      // do print (47,47 / 47,58 / 4,95 contra 47,48 / 47,58 / 4,94).
      //
      // il  = capital - pooled = 743,12 - 730,48 = 12,64 (era 9,83)
      // pnl = pooled + fees - capital = 32,49, e confere pelo outro lado: 45,13 - 12,64.
      //       +4,37% sobre o capital em 8 dias.
      // ⚠ `apr`/`poolApr`/`feeApr` SEGUEM OS DA ABERTURA (72,09 / 50,25) de proposito.
      // O print da posicao v4 nao traz APR nenhum, e o realizado em 8 dias anualiza para
      // ~277%/ano (45,13 / 743,12 / 8 x 365) — numero alto demais para publicar como se
      // fosse taxa. Se o Lucas quiser o realizado no site, e decisao dele; ate la fica o
      // do painel, que e o unico que a Uniswap chancelou.
      //
      // ── PRINT 31/10/2026 (2 dias de pool) — ELA ENTROU NO RANGE E COMPROU ──────
      // Position US$ 733,29 · IN RANGE · market 2.248,51 (range 2.190,79-2.347,75).
      // Composicao 62,32% ETH / 37,68% USDC = 0,203 ETH (US$ 457,01) + 276,28 USDC.
      // Abriu 100% USDC em 29/10 com o ETH a 2.348,87 (fora do range por cima); o ETH
      // caiu para 2.248,51 e a pool fez exatamente o que foi desenhada para fazer:
      // COMPROU 0,203 ETH na queda, a um preco medio dentro do range.
      //
      // Earnings do painel US$ 30,85, que sao TRES coisas e so duas entram aqui:
      //   fees ETH   US$ 14,58 (0,006 ETH)  47,25%  -> uncollectedFees
      //   fees USDC  US$ 13,92 (13,92 USDC) 45,14%  -> uncollectedFees
      //   rewards    US$  2,35 (2,35 USDC)   7,60%  -> NAO lancado (nao resgatado)
      // O reward fica de fora pela mesma regra dos rewards da AAVE e da Kamino: so
      // entra quando for resgatado. Entao uncollectedFees = 14,58 + 13,92 = 28,50.
      //
      // PnL = pooled 733,29 + fees 28,50 - capital 743,12 = +18,67 (+2,5% em 2 dias).
      // `il` 9,83 = capital - pooled: e a divergencia de ter comprado ETH enquanto ele
      // caia, medida contra ter ficado 100% em USDC. As taxas cobriram quase o triplo.
      // ⚠️ `apr`/`poolApr`/`feeApr` seguem sendo os do painel da ABERTURA (72,09 / 50,25)
      // de proposito: 28,50 em 2 dias anualiza para ~700%, que e ruido, nao taxa. Mesma
      // decisao tomada no ciclo da Robinhood em 14/08/2026. Pedir o APR do painel no
      // proximo print para atualizar a taxa com amostra maior.
      // ── COMO FOI MONTADA (29/10/2026, Ethereum) ──────────────────────────────
      // 17:12 withdraw 755,119968 USDT da AAVE (tx 0x73ed...1a04) -> approve Velora
      // -> swapExactAmountIn 755,12 USDT por 742,37 USDC (tx 0xe685...a22e) ->
      // approve Permit2 -> multicall Uniswap v4 com 743,12 USDC (tx 0xbe2c...e927).
      //
      // 🔸 Os 743,12 sao 742,37 do swap + os 0,74 USDC que sobraram da quitacao de
      // 23/10 e estavam FORA da contabilidade (1 centavo de arredondamento). Entao
      // a pool nasce com +0,74 de correcao de registro, nao de ganho.
      //
      // ⚠️ O SWAP CUSTOU CARO: 755,119968 USDT valiam US$ 754,28 (o print da AAVE da
      // o USDT a 0,99889) e vieram 742,37 USDC = **-US$ 11,91, 1,58%** em stable->stable,
      // onde o normal e ~0,01-0,05%. E a SEGUNDA vez: em 02/10 a troca de USDS por USDC
      // custou ~1,6% em taxa de protocolo. Nao e slippage de liquidez (o par USDT/USDC
      // e dos mais profundos que existem) — e taxa de roteador/interface. Vale testar
      // Curve ou Uniswap direto no proximo. Gas das 5 txs ~US$ 1,14, nao descontado
      // (mesma regra do gas desde 15/07/2026).
      //
      // ── ESTRATEGIA: pool de COMPRA (inversao da saida gradual) ───────────────
      // Entra 100% USDC e vira ETH conforme o preco CAI dentro do range. Abriu
      // **fora do range por cima** (market 2.348,87 > max 2.347,75), ou seja 0% ETH /
      // 100% USDC: enquanto o ETH nao recuar abaixo de 2.347,75 a posicao nao compra
      // nem gera taxa. Preco medio de compra se percorrer o range inteiro:
      // sqrt(2190,79 x 2347,75) = ~US$ 2.268.
      // ⚠️ MESMA TESE do ciclo de 26/08 na Robinhood, que fechou 0 a 0 porque o ETH
      // nunca voltou para dentro do range (ver `poolHistory`). A diferenca agora: o
      // range comeca 0,05% abaixo do mercado, nao 0,04% acima — fica a um movimento
      // minimo de comecar a trabalhar.
      //
      // APR do print: total 72,09% = 50,25% de taxa (24h) + 21,85% de reward em USDC.
      // `feeApr` guarda so a parte de taxa; `apr`/`poolApr` o total COM reward. Os dois
      // sao do painel da Uniswap (prospectivos, extrapolam as ultimas 24h) — nao e o
      // realizado. Fees earned no print: US$ 0 (recem aberta).
      // Card ESTATICO: sem fetch on-chain para v4 — atualizar por print.
      // ── histórico do ciclo anterior (WETH/USDG, Robinhood) ───────────────────
      // Ciclo anterior (aberto 14/07/2026) fechado em 07/08/2026: pooled $349,15
      // + fees $13,04 = ~$362,19 realizado (capital de entrada $343 → ganho
      // ~$19,19). Lucas tentou migrar para outra pool v4 mas não conseguiu abrir
      // — voltou e reabriu a MESMA pool v3 WETH/USDG (Robinhood, mesmo range),
      // redepositando o proveniente do fechamento. Ver histórico (fechado) em
      // pools.html POOLS + relatorio.html POOLS_DATA.
      // Print Uniswap 07/08/2026: nova posição $364,28 = 0,150 WETH ($287,73) +
      // 76,55 USDG ($76,55), fees $0,000001 (recém aberta, arredondado p/ 0).
      // Market $1.913,30, range $1.852,38–$2.166,83, in-range. Estratégia mantida:
      // saída gradual ETH→USDG. Card ESTÁTICO (chain nova, sem fetch on-chain) —
      // Lucas envia valores por print.
      // ── Print Revert 14/08/2026 ──────────────────────────────────────────
      // ATENÇÃO (metodologia): a Revert trata isto como UMA posição contínua
      // desde 14/07/2026 (mesma NFT — o "fechamento" de 07/08 foi remove+add
      // liquidity na MESMA posição, não uma NFT nova): 30,9 dias de idade,
      // fees lifetime $14,72 = $12,90 coletadas (ciclo 1, já lançadas como
      // pool FECHADA em pools.html/relatorio.html com $13,04) + $1,81 não
      // coletadas (ciclo 2, desde 07/08). PnL lifetime $18,84 · ROI 2,68%.
      // Os campos de ESTOQUE abaixo (pooled/fees/pnl/daysOpen) são do CICLO 2
      // apenas, para não duplicar o ciclo 1 que já está no histórico.
      // Os campos de TAXA (apr/poolApr/feeApr) usam os números lifetime da
      // Revert (64,57% / 50,91%): taxa é melhor estimada na amostra longa —
      // anualizar 7 dias daria ruído (o PnL −$4,33 do ciclo 2 é só o ETH
      // caindo de $1.913,30 → $1.876,06, não performance da pool).
      // Composição agora: 0,17501149 WETH ($328,24) + 29,9106110 USDG ($29,90).
      // Entrou 0,150 WETH + 76,55 USDG → girou pra mais WETH na queda (compra
      // automática na baixa dentro do range, como a estratégia prevê).
      // IL do ciclo 2 ≈ 0 (HODL da cesta de entrada valeria $357,96 vs pooled
      // $358,14). Gas lifetime 0,00003943 ETH ($0,07). In-range.
      // ── 20/08/2026: FEES COLETADAS + POSIÇÃO SAIU DO RANGE POR CIMA ───────
      // (a) Coleta: Lucas recolheu as taxas do ciclo 2 e trocou por USDG na
      //     Robinhood (swap 0,0023 ETH → 5,28 USDG, gas $0,0067). Logo
      //     totalFees do ciclo 2 = $5,28 REALIZADOS e uncollectedFees = 0.
      //     Os 5,28 USDG ficaram na carteira (Lucas quer recomprar ETH mais
      //     barato depois) e NÃO estão lançados em `stables` por decisão dele
      //     — entram quando ele registrar no CoinGecko.
      // (b) No mesmo bloco de transações houve um segundo swap (0,0080 ETH →
      //     18,50 USDG). NÃO é taxa desta pool: é ETH que já tinha sido
      //     retirado da pool antiga da Base (taxas já contabilizadas naquele
      //     registro histórico) e que o Lucas só vendeu agora, ao preço-alvo.
      //     Não lançar como renda — é rotação ETH→USDG. Registrado no Diário.
      //     REGRA (Lucas, 20/08/2026): as duas pools tinham o MESMO objetivo —
      //     se saíssem do range por cima, as fees em ETH seriam vendidas por
      //     USD de qualquer jeito. Ou seja, manter fee em ETH depois do
      //     fechamento é POSIÇÃO DIRECIONAL, não pool: a fee já foi lançada em
      //     USD no fechamento daquele registro, e o que veio depois pertence ao
      //     holding. Sempre que aparecer um swap de "fee velha" assim, tratar
      //     como rotação de holding — nunca como renda de pool.
      // (c) ETH a ~$2.283–2.309 > rangeMax $2.166,83 ⇒ posição FORA DO RANGE
      //     POR CIMA = 100% USDG. A saída gradual ETH→USDG COMPLETOU.
      //     `pooled` 382,80 é DERIVADO (sem print, chain sem fetch), não chute:
      //     do print de 14/08 (0,17501149 WETH + 29,9106110 USDG @ $1.876,06)
      //     sai L = 109,06 pelos dois lados; acima do range o valor é
      //     L × (√pb − √pa) = 109,06 × 3,50993 = 382,80 USDG — e, por estar
      //     100% em stable, esse número NÃO se move mais enquanto ETH ≥ $2.167.
      //     Conferir no próximo print; se divergir, o print manda.
      //     Resultado do ciclo 2 em USD (a régua do Lucas): 382,80 + 5,28
      //     − 364,28 = +$23,80 (+6,53% em 13 dias). Preço médio de saída
      //     ≈ √(1852,38 × 2166,83) = $2.003.
      // ── (d) 20/08/2026: APORTE MONO-ATIVO DE 23,78 USDG (decisão do Lucas) ─
      //     Ele mantém a pool e devolveu os 23,78 USDG (5,28 da fee coletada +
      //     18,50 da venda do ETH velho) para a MESMA posição, mono-ativo. Com
      //     o preço acima do range a posição é 100% USDG, então dá para
      //     adicionar só USDG. Tese: espera capitulação até outubro e quer a
      //     posição comprando ETH na descida.
      //     CONTABILIDADE (para não contar duas vezes):
      //       capital 364,28 → 388,06 (+23,78 aportados)
      //       pooled  382,80 → 413,05 (PRINT Uniswap 20/08, ver (e) abaixo)
      //       totalFees fica 5,28 (fee JÁ realizada; ao ser reinvestida vira
      //         capital novo, por isso entra nos dois lados e o pnl não muda)
      //       pnl = 413,05 + 5,28 − 388,06 = 30,27 ✔ (confere pelo outro lado:
      //         capital externo 364,28 + 18,50 = 382,78 → 413,05 − 382,78 = 30,27)
      //       holdings.ETH: NÃO mexer (fica 2,37632741). Ver (f) abaixo.
      // ── (f) 21/08/2026: A SUBTRAÇÃO DOS 0,0080 ETH FOI REVERTIDA ──────────
      //     Em 20/08 os holdings.ETH foram baixados 2,37632741 → 2,36832741 por
      //     medo de contar o mesmo dinheiro duas vezes (no ETH e na LP). ERRADO,
      //     e a condicional que ficou escrita aqui foi resolvida em 21/08:
      //     ⇒ REGRA CONFIRMADA PELO LUCAS (21/08/2026): ele NÃO lança no
      //       CoinGecko as taxas recebidas em ETH das pools. Elas ficam fora da
      //       contabilidade até virarem outra coisa. Logo o 2,37632741 do
      //       CoinGecko NUNCA incluiu aqueles 0,0080 de fee — subtrair removeu
      //       ETH que nunca esteve lançado (patrimônio ~$19 subestimado).
      //     Confirmado por DUAS evidências independentes:
      //       1. Print CoinGecko de 21/08 (DEPOIS da venda) ainda mostra
      //          2,37632741 — o livro dele não perdeu ETH nenhum.
      //       2. `git log` do data.js: a qty de ETH ficou parada em 2,37632741
      //          de 23/06 a 20/08. A pool da Base fechou em 14/07 gerando fee em
      //          ETH e a qty NÃO subiu — prova que fee em ETH nunca entra no CG.
      //     Não há dupla contagem: os 18,50 USDG que entraram na LP vieram de um
      //     ETH que estava FORA do CoinGecko. O patrimônio sobe 18,50 não como
      //     ganho, mas como valor real que passou a ser rastreado.
      //     ⇒ ⚠️ REGRA REVOGADA EM 21/08/2026 — ver (f) abaixo. Ela mantinha fora da
      //       contabilidade rendimento que existe de verdade. Vale agora a regra
      //       unificada do SOL/USDS: yield entra como quantidade, custo zero.
      // ── (e) PRINT Uniswap 20/08/2026 (confirma o aporte, valor manda) ────
      //     Position $413,05 · 0% WETH / 100% USDG (0 WETH + 413,05 USDG) ·
      //     Out of range · market $2.277,72 · range $1.852,38–$2.166,83 ·
      //     "Fees earned $0 — you have no earnings yet" = confirma que a coleta
      //     zerou o contador (uncollectedFees:0 está certo).
      //     A derivação de $382,80 feita antes do print (via L da leitura de
      //     14/08) ficou 1,59% BAIXA: 413,05 − 23,78 aportados = 389,27 real
      //     contra 382,80 estimado. Causa: L vem de uma diferença de raízes
      //     muito próximas (√P − √pa ≈ 0,274), então arredondamento do preço
      //     exibido no print amplifica o erro. LIÇÃO: derivar L serve para não
      //     deixar o card congelado num valor obsoleto, mas quando chegar print
      //     o print manda — não tentar reconciliar a diferença como aporte.
      //     Resultado do ciclo 2: +$30,27 sobre $382,78 de capital externo
      //     (+7,91% em 13 dias). Posição agora é 100% stable, esperando o preço
      //     voltar ao range para comprar ETH na descida (Lucas espera
      //     capitulação até outubro). Enquanto fora do range: taxa ZERO.
      // ── (f) RECONCILIAÇÃO DO ETH COM O COINGECKO (21/08/2026) ────────────
      //     Print CoinGecko 21/08: ETH 2,25752 (era 2,37632741). O ajuste veio de
      //     DOIS lançamentos, feitos pelo Lucas:
      //       −0,183      saída do ETH que entrou na pool em 14/07 e hoje é USDG
      //       +0,0642     entrada de yield a custo zero (aWETH da AAVE + taxas em
      //                   ETH de pools que nunca tinham sido lançadas)
      //       = 2,25752, batendo com a soma que ele fez na carteira (AAVE + wallet)
      //     `invested` fica em 4880.53: o que saiu era LP e o que entrou é renda.
      //
      //     ⇒ DUAS REGRAS QUE PASSAM A VALER (substituem a de 21/08 de manhã):
      //       1. ETH (ou qualquer token) que entra numa pool SAI do CoinGecko no
      //          mesmo dia. A partir daí quem conta aquele valor é a LP —
      //          Patrimônio = CoinGecko + LP − dívida, então deixar nos dois lados
      //          é dupla contagem. Os 0,183 ficaram contados em dobro de 14/07 a
      //          21/08 (~$434 de patrimônio inflado no pico).
      //       2. Yield em qualquer token (aToken da AAVE que cresce sozinho, fee de
      //          pool recebida em ETH) ENTRA no CoinGecko como quantidade, com
      //          custo zero — mesma regra já aplicada ao SOL e ao USDS em 15/07.
      //          O `invested` nunca sobe com yield; o ganho aparece como P&L.
      //
      //     O USDG da pool NÃO foi lançado no CoinGecko, e é assim que deve ser:
      //     os $413,05 já entram pelo lado da LP (defi.uniswapV3.pooled).
      //
      //     ── REGRA REFINADA (22/08/2026) — o critério NÃO é "operação vs hold" ──
      //     Fica FORA do CoinGecko só o que JÁ É CONTADO EM OUTRO LUGAR:
      //       · pool/LP        → fora  (contada por defi.uniswapV3.pooled)
      //       · caixa em corretora → DENTRO (não existe outro campo que a conte;
      //         se sair do CoinGecko, some do patrimônio). Mesma natureza das
      //         stables na AAVE/Kamino, que sempre estiveram lançadas.
      //     Aplicado em 22/08: +185 USDT de caixa na corretora (ordem em aberto
      //     para comprar BTC numa queda) lançados no CoinGecko a custo US$ 185 —
      //     stable com custo em USD dá P&L zero, que é o correto. O custo em BRL
      //     desse aporte vive na planilha Custo_BRL (aba Fiscal), não aqui.
      //
      //     ⚠️ PENDENTE: os números informados não fecham entre si — AAVE 2,16
      //     (print, arredondado) + carteira 0,131 = 2,291, contra o total de
      //     2,25752 que ele somou. Resíduo de 0,03348 ETH (~$79). O supply exato
      //     do aWETH resolveria; afeta também `principals.aave.WETH` (2,15) e o
      //     cálculo de juros acumulados do emprestimos.html.
      // ── (g) 24-26/08/2026: DESVIO DE 2 DIAS PARA A BASE E VOLTA ──────────
      //     Sequencia confirmada pelo Lucas (Diario 24/08 + prints Uniswap):
      //       24/08 (seg) — a posicao estava fora do range por cima desde 20/08 e
      //         o preco nao voltou ao range no fim de semana. Ele decidiu remontar
      //         e viu que o APR estava mais alto na BASE, entao desmontou na
      //         Robinhood (~$413,05), fez bridge e montou WETH/USDC 0.3% na Base:
      //         $411,63 = 0 WETH + 411,63 USDC, range $2.208,39-$2.460,24,
      //         market $2.475,07 (ja entrou fora do range por cima, 0,6%).
      //       26/08 (qua) — desmontou a Base recolhendo $412 (dos quais $0,80 de
      //         fees), bridge de volta para a Robinhood chegando $410, e remontou
      //         WETH/USDG 0.01% com RANGE NOVO. Decisao: fica na Robinhood ate
      //         fechar a pool - sem mais bridges.
      //     VEREDITO DO DESVIO (registrar, e a licao que sobra):
      //       fees ganhas na Base .............. +$0,80 em 2 dias
      //       atrito das duas bridges ......... ~-$3,40 ($413,05 -> $411,63 na ida,
      //                                          $412 -> $410 na volta)
      //       resultado liquido ............... ~-$2,60
      //       e o range montado na Base ($2.208,39-$2.460,24) e praticamente
      //       IDENTICO ao que ele remontou de volta na Robinhood
      //       ($2.207,95-$2.464,17) - a viagem inteira terminou no mesmo lugar.
      //     ⚠️ FEE TIER MAIOR != APR REALIZADO MAIOR. O que atraiu foi o 0,3% da
      //       Base contra o 0,01% da Robinhood (30x), mas em WETH/USDC na Base o
      //       tier de 0,3% concorre com muita liquidez e recebe pouco roteamento
      //       de volume. Antes de migrar por APR, olhar volume/TVL do tier
      //       especifico e descontar o custo de bridge de ida E volta.
      //     Lancamento: os dois trechos estao como linhas SEPARADAS no historico
      //     (pools.html POOLS + relatorio.html POOLS_DATA) - Robinhood 07/08-24/08
      //     ($5,28) e Base 24/08-26/08 ($0,80). YTD 2026 de fees: $124,02.
      // ── PRINT Uniswap 26/08/2026 (fonte dos numeros do ciclo atual) ──────
      //     WETH/USDG v3 0,01% · Robinhood Chain · Out of range
      //     Position $410,00 · 0% WETH / 100% USDG (0 WETH + 410,00 USDG)
      //     Fees earned $0 ("you have no earnings yet" = posicao recem-aberta)
      //     Range NOVO: min $2.207,95 / max $2.464,17 · market $2.465,15
      //     ⇒ esta fora do range por CIMA por apenas 0,04% ($0,98). Qualquer
      //       recuo do ETH ja poe a posicao dentro do range e ela volta a
      //       gerar taxa. Enquanto estiver fora: taxa ZERO.
      // ── INVERSAO DA ESTRATEGIA (registrar, muda a leitura do card) ────────
      //     Os ciclos anteriores eram SAIDA GRADUAL ETH->USDG (entrava ~100%
      //     WETH e vendia subindo). Este ciclo entra 100% USDG com o preco
      //     ACIMA do range: e o inverso — ENTRADA GRADUAL USDG->ETH, comprando
      //     ETH conforme o preco cai dentro do range. Bate com a tese do Lucas
      //     (capitulacao ate outubro). Preco medio de compra se percorrer o
      //     range inteiro ≈ √(2207,95 × 2464,17) = $2.332.
      //     ⚠️ Range curto (11,6% de largura, $2.207,95-$2.464,17): se o ETH
      //       cair forte a posicao vira 100% WETH rapido e para de comprar.
      // ── POOL FECHADA ~28/08/2026 — NAO HA POSICAO ABERTA HOJE ────────────
      //     FONTE: Diario DeFi do Notion (pagina "Diario DeFi", secao intitulada
      //     "ETH/USDG 0.1% (ROBINHOOD) FECHADA 0 A 0"), confirmado pelo Lucas em
      //     01/09/2026. Ultimo callout da secao, sem data (a pagina foi editada
      //     pela ultima vez em 28/08/2026):
      //        "Pensei melhor e fechei essa pool sem nenhuma taxa."
      //     Ou seja: o ciclo aberto em 26/08 com $410 (100% USDG, fora do range
      //     por cima) foi encerrado poucos dias depois SEM GERAR TAXA NENHUMA —
      //     o ETH nunca recuou para dentro do range enquanto a posicao existiu.
      //     Resultado do ciclo: $0. `pooled` = 0, `status` = closed.
      //
      //     ⚠️ ONDE O DINHEIRO FOI PARAR (e por que isso NAO e aporte novo):
      //     os ~$410 sairam da pool, viraram USDT e foram depositados na AAVE.
      //     E exatamente o deposito de 406,27 USDT que apareceu no print de
      //     01/09 (410 − ~3,7 de atrito de bridge/swap). Duas conferencias:
      //       · CoinGecko USDT +408,56 no periodo = AAVE +407,98 (1.604,84 ->
      //         2.012,82) + 1,71 de yield. Bate.
      //       · Custo: o ETH que financiou a pool (0,183, deposito de 14/07) foi
      //         retirado de `holdings` em 21/08 mas o custo dele ficou em ETH.
      //         Agora que virou USDT, o custo VIAJA JUNTO: ETH 4.880,53 ->
      //         4.474,26 e USDT 1.772,92 -> 2.179,19. Total investido NAO MUDA
      //         (fica nos 10.642,50 de antes) porque nao entrou dinheiro novo —
      //         foi uma troca de ETH por stable dentro do proprio portfolio.
      //         Validacao: USDT vale 2.196,95 contra custo 2.179,19 = +17,76,
      //         praticamente igual aos 18,90 de EARNINGS declarados pela AAVE.
      //         Uma stable com P&L igual ao proprio yield e o resultado correto;
      //         se o custo tivesse ficado no ETH, o USDT exibiria +$425 de
      //         "lucro" fantasma (o mesmo artefato combatido em 23/06/2026).
      //
      //     ⚠️ LICAO (foi o erro cometido no fechamento de agosto, antes da
      //       correcao): sem print, eu DERIVEI a composicao da pool pela
      //       matematica de v3 e conclui que ela tinha entrado no range e estava
      //       comprando ETH. A matematica estava certa; a PREMISSA (existe uma
      //       posicao aberta) estava errada. Derivar o estado de uma posicao so
      //       vale depois de confirmar que a posicao existe — checar o Diario
      //       DeFi do Notion ANTES, nao depois.
      note:'POOL DE COMPRA ATIVA (inverso da saida gradual): entra em USDC e vira ETH conforme o preco CAI dentro do range. Print de 06/11, 8 dias depois de aberta: IN RANGE, 74,39% ja convertida em ETH (0,243 ETH + 187,10 USDC), +US$ 32,49 de resultado (+4,37% sobre o capital). Em 31/10 estava em 62,32% \u2014 seguiu comprando a queda. O ciclo ANTERIOR (WETH/USDG 0.01% na Robinhood, aberto 26/08) fechou 0 a 0 em ~28/08 sem gerar taxa nenhuma (fonte: Diario DeFi do Notion, secao "FECHADA 0 A 0") — o ETH nunca voltou para dentro do range; os ~$410 viraram USDT e foram para a AAVE. Esta esta tendo o destino oposto: entrou no range em 2 dias.'
    }
  },

  // Cost basis do lending (principal depositado/emprestado, SEM juros). Usado pela
  // seção JUROS EM TEMPO REAL do emprestimos.html: juros = atual − principal.
  // ATUALIZAR quando houver novo depósito/saque/reempréstimo — senão o depósito novo
  // aparece como se fosse juros ganho (foi o bug encontrado em 14/08/2026).
  //
  // ⚠️ AS DUAS ARMADILHAS (as duas já aconteceram — 14/08/2026):
  //   1. NUNCA fazer `principal = supply do print`. Na Kamino/AAVE o yield COMPÕE
  //      dentro do saldo, então o supply do print SEMPRE inclui juros. Igualar os
  //      dois zera o juro acumulado exibido no site.
  //   2. NUNCA esquecer de somar um depósito. Se o Lucas aporta e o principal fica
  //      parado, o aporte novo aparece como "juros ganhos" (foi assim que o site
  //      chegou a mostrar +316 USDT e +4,09 SOL de juros que não existiam).
  //
  // MANUTENÇÃO: o Lucas avisa por print toda vez que deposita/saca. Basta somar ou
  // subtrair o valor informado aqui. NÃO é preciso o CSV toda semana — ele só serve
  // para auditar/reconstruir o baseline se houver suspeita de drift (ou no fim do
  // ano, para o IR). O baseline abaixo foi cravado com o CSV de 15/07/2026.
  //
  // ── FONTE ON-CHAIN DOS PRINCIPALS DA AAVE (08/09/2026) ────────────────
  // Os principals da AAVE deixaram de ser derivados de print arredondado.
  // Agora vêm do histórico on-chain, via a GraphQL pública da Aave
  // (api.aave.com/graphql, query `activities` — a mesma fonte que o MCP
  // server oficial mcp.aave.com expõe). Reprodução:
  //   activities(request:{ query:{chainIds:[1]}, user:"0x5a9a…f396",
  //     types:[SUPPLY,WITHDRAW,BORROW,REPAY], pageSize:FIFTY })
  // 15 movimentos, 01/04/2026 → 28/08/2026. Somatório:
  //   USDT supply 3.443,900978 − withdraw 1.448,00 = 1.995,900978
  //   WETH supply 2,209740 (1,88 + 0,269740 + 0,06), zero saques
  //   USDC borrow 748,00, zero repay  → confere com o valor que já estava
  //
  // ⚠️ O `activities` só cobre a V4 (começa em 01/04/2026, a migração).
  //   A V3 foi auditada à parte pelos aTokens antigos via Alchemy
  //   (alchemy_getAssetTransfers em aEthWETH 0x4d5F…14E8 e aEthUSDT
  //   0x2387…086a, mint = supply / burn = saque). Resultado: a posição V3
  //   está ZERADA — aWETH entradas 2,03376729 = saídas 2,03376729 e
  //   aUSDT entradas 2.373,534210 vs saídas 2.373,534209 (dust). Tudo
  //   migrou para a V4 em 01–02/04/2026, então nada de V3 falta aqui.
  //
  // CORREÇÃO QUE ISTO TROUXE: o fechamento de agosto registrou os depósitos
  //   como "USDT +406,27" e "WETH +0,0604" (derivados do card, arredondado).
  //   On-chain foram +408,564790 e +0,060000. Os 2,29 a mais de USDT eram
  //   contados como juro — mesma classe do bug de 14/08, em escala menor
  //   (juro do USDT exibido caiu de 19,65 para 17,67, o valor real).
  //
  principals: {
    aave:   {
      WETH: 3.069959342722521912,   // ⚡ 11/12/2026: +0,075 depositados (16:55, block 26609206, US$ 108,40) - confere com o principal do MCP.   // ⚡ 28/11/2026: +0,19 depositados as 9:39 (block 26513785, valor US$ 312,75, taxa de rede US$ 0,05). 2,804959342722521912 + 0,19 = 2,994959342722521912. Derivado do print e nao do MCP (rede bloqueada nesta sessao), mas os 0,19 sao EXATOS: e o campo 'Deposited' do print da propria transacao.   // ⚡ 12/11/2026: +0,45 depositados (block 26400300). MCP confere na casa decimal. 2,354959342722521912 + 0,45 = 2,804959342722521912.   // 04/11/2026: 2,289740094733585726 + 0,065219247988936186 depositados (MCP confere). ⚠️ Sem subir o principal aqui, o deposito apareceria como JURO GANHO — bug de 14/08/2026.   // ON-CHAIN EXATO: 2,209740 + 0,08 depositados em 18/09/2026 (MCP confere). Antes: 1,88 (01/04) + 0,269740 (05/06) + 0,06 (28/08), zero saques
      USDT:  0,            // ⚡ ZERADO em 29/10/2026: saque TOTAL de 755,119968 para montar a pool ETH/USDC v4 (MCP confirma — o item de USDT sumiu do spoke).   // 24/10/2026: 925,900978 - saque de 200 para as ordens limite de ETH (MCP get_user_activity confirma o unico movimento do dia: WithdrawActivity 200 USDT, 14:41:35 UTC, tx 0xf25c138e...aec00).   // 23/10/2026: 1.695,900978 - saque de 770 para quitar a divida (MCP confere o principal na casa decimal).   // ON-CHAIN EXATO: 1.995,900978 - saque de 300 em 15/09/2026 (MCP confere). Antes: supply 3.443,900978 - saques 1.448,00
      GHO:  450,          // ⚡ 20/11/2026: terceiro borrow, +250 nominais (block 26457209) -> 200 + 250. O MCP segue devolvendo o SCALED (449,425324871915749659); o nominal e 450 e o juro real e 0,146268 GHO.   // ⚡ 15/11/2026: segundo borrow de 100,00 GHO nominais (block 26420119) -> 100 + 100. O MCP segue devolvendo o SCALED (199,425324871915749659) no campo `principal`; o nominal e 200 e o juro real e 0,034164 GHO.   // ⚡ 12/11/2026: borrow de 100,00 GHO nominais (block 26399237). ⚠️ NAO usar o campo `principal` do MCP aqui (99,425324871915749659): aquilo e o SCALED balance, dividido pelo indice do mercado de GHO, e gravar aquele numero criaria 0,58 GHO de juro fantasma no card de 'Juros em Tempo Real'. O nominal e 100 e o juro real (balance 100,001602763327140316 - 100) e 0,0016 em ~3 horas, consistente com 4% a.a.
      USDC: 0         // ⚡ ZERADO em 23/10/2026: divida quitada (repay de 768,40 USDC). Era 748,00 — borrow inicial (refin. 10/04/2026). Confere: 760,17 − 748 =
                      // 12,17 = exatamente o 'fees paid' do print AAVE.
    },
    kamino: {
      SOL:  31.576556937,   // ⚡ 11/12/2026: +5,70825 SOL depositados (vieram da ordem limite de ETH trocada por SOL + SOL da OKX).   // 25/11/2026: 25,128306937 + 0,740000000 depositados (os SOL comprados com o resto do borrow de 20/11). Juro retido na Kamino continua 1,543788318 SOL (27,412095255 - 25,868306937), contra 1,543516044 antes do deposito - ou seja, o deposito NAO virou rendimento. Era exatamente esse o bug de 14/08/2026.    // 04/11/2026: 23,645990 + 0,762311673 depositados (os SOL sacados da OKX). ⚠️ Deposito NAO e juro — sem subir o principal aqui o site mostraria 2,25 SOL de rendimento em vez de 1,48.   // 23,274227 (CSV ate 15/07) + 0,371763411 depositados 27/08/2026
      USDS: 0,           // 300,392689->0 (02/10): USDS inteiro sacado para o repay
      USDC: 478.599493   // 388,689923->378,599493 (02/10, 2o repay): -10,09043 pagos com KMNO convertido. Antes: 690,834084->388,689923 no 1o repay de 302,144161. Antes: 754,183048 (CSV ate 15/07) − 63,348964 repagos 27/08/2026
    }
    // ── Kamino: derivados do CSV oficial (Transaction History), 65 movimentos
    //    01/02/2025 → 15/07/2026. Cobrem a obrigação INTEIRA (ciclos K1–K4), não
    //    só o ciclo corrente — por isso USDC 754,18 e não os 807,49 do K4 isolado.
    //    Confere com o print de 14/08/2026:
    //      SOL   24,48   − 23,274227  = +1,2058 SOL retidos (~$90,53)
    //      USDS  304,07  − 300,392689 = +3,68 USDS retidos
    //      USDC  823,63  − 754,183048 = 69,45 USDC de juros já pagos
    //
    //    ATENÇÃO — não bate (e não deve bater) com o "Interest Earned +$153,62" que a
    //    Kamino mostra: aquilo é juro ACUMULADO DE TODA A VIDA, incluindo o que já foi
    //    sacado. Dos 6,13 SOL sacados ao longo de 2025, parte era juro realizado. O que
    //    o site calcula (atual − principal ≈ $94) é o juro AINDA RETIDO na posição, que
    //    é a métrica certa para "juros acumulados" de uma posição aberta.

    //    O SOL comprado em 05/08/2026 (+0,374988) NÃO foi depositado — ficou na carteira
    //    (holdings 24,765222 vs supply 24,48). Por isso o CSV termina em 15/07 e continua
    //    completo.
  },
  // ── RECONCILIACAO COMPLETA COM O COINGECKO (22/08/2026) ──────────────────
  // Varredura das 4 carteiras EVM + posicoes em DeFi + AAVE, cruzada token a token
  // com o print do CoinGecko. Ajustes lancados pelo Lucas:
  //   ETH    2,25752      -> 2,23062       (AAVE 2,1629 + carteiras 0,06595 + Yearn V3 0,0018)
  //   EIGEN  153,36298802 -> 131,44388802  (o CoinGecko estava a mais)
  //   XAI    692,86       -> 898,879       (estava STAKED em "unity capital X IF" —
  //                                         por isso nao aparecia na lista de tokens)
  //   POL    218          -> 218,07
  //   USDT   1.487,524    -> 1.789,524     (AAVE 1.604,84 + corretora 185 + carteira 0,269)
  // RDNT ficou de fora de proposito: a diferenca de -12,39 unidades vale 1 CENTAVO e o
  // XAI provou que existe posicao em stake fora da lista. So mexer se aparecer numa varredura.
  //
  // `invested` do USDT = 1.772,92, nao 1.789,52: dos 302 que faltavam, 17,19 sao juros
  // declarados pela propria AAVE (campo EARNINGS) e entram a custo zero; os outros 285,40
  // sao principal que o Lucas depositou e nunca lancou — esses SIM tem custo.
  // Os demais ajustes nao mexem em `invested`: correcao de contagem, nao operacao. O XAI
  // extra entrou a custo zero (recompensa de staking) — confere com o GP do print.
  //
  // ✅ ORIGEM CONFIRMADA (Lucas, 01/09/2026): aporte novo mesmo, USDT parado esperando
  // ponto de entrada para comprar. Nao e dinheiro que ja estava no portfolio.
  // ⚠️ PENDENTE (agora e a unica coisa que falta neste item): como entrou dinheiro de
  // fora, o custo em BRL precisa ser lancado na planilha Custo_BRL (aba Fiscal) — hoje
  // em R$ 36.632,97 e sem esses ~285 USDT. Falta a data e o cambio da conversao.
  //
  // ── CURVA DE PATRIMONIO (mensal, fechamento) — FONTE UNICA ────────────────
  // Promovida para ca em 04/09/2026. Antes existiam DUAS copias: a de
  // portfolio_analytics.html (WEEKLY_UPDATE.wealthCurve) e uma copia manual em
  // index.html (WEALTH_VALUES/INVESTED). A do index ficou TRES MESES atrasada
  // (terminava em 05/26 com $8.872 / aporte $6.261 contra 08/26 $9.295 / $7.610),
  // e como ela alimenta o CAGR e a TIR do hero da landing, a pagina publica exibia
  // numeros errados. As duas paginas leem daqui agora; os literais que sobraram nelas
  // sao so fallback para o caso de este arquivo nao carregar.
  //
  // ⚡ MANUTENCAO: NAO EDITAR A MAO (desde 05/09/2026).
  // `scripts/close-month.js` acrescenta o ponto do mes que fechou, e a Action
  // .github/workflows/close-month.yml roda isso todo dia 1. Definicao unica:
  //   labels   -> 'MM/AA' do mes que fechou
  //   values   -> ultimo snapshot do mes em networth-history.json, patrimonio
  //               BRUTO = holdings x preco (inclui colateral DeFi) + stables + LP,
  //               ANTES da divida
  //   invested -> aporte acumulado anterior + soma de `contributions` daquele mes
  // Para registrar um aporte novo, adicione UMA linha em `contributions` (acima).
  //
  // Historico do bug que motivou a automacao: 07/26 e 08/26 tinham entrado como
  // patrimonio LIQUIDO (depois da divida) enquanto todo o resto da serie e BRUTO —
  // um degrau falso de ~US$ 1.525 que contaminava retorno mensal/anual, TWR, XIRR,
  // drawdown e benchmark. Corrigido pelo script em 05/09/2026 (7031->8623, 9295->11037).
  //
  // Os tres arrays precisam ter o MESMO comprimento: todo o resto (retornos mensais,
  // retorno anual, TWR, XIRR, drawdown, benchmark CDI/IPCA) e derivado daqui.
  wealthCurve: {
    labels:   ['01/22','02/22','03/22','04/22','05/22','06/22','07/22','08/22','09/22','10/22','11/22','12/22','01/23','02/23','03/23','04/23','05/23','06/23','07/23','08/23','09/23','10/23','11/23','12/23','01/24','02/24','03/24','04/24','05/24','06/24','07/24','08/24','09/24','10/24','11/24','12/24','01/25','02/25','03/25','04/25','05/25','06/25','07/25','08/25','09/25','10/25','11/25','12/25','01/26','02/26','03/26','04/26','05/26','06/26','07/26','08/26','09/26','10/26','11/26','12/26'],
    values:   [853,860,1037,1108,1037,544,772,896,742,923,754,777,1119,1224,1388,1542,1570,1667,1780,1624,1639,1922,2226,2605,2959,3604,4636,4524,5471,5112,5955,5226,5170,6020,8153,8634,8570,7907,6760,6263,8069,8386,9424,8365,8545,12312,11610,10857,9511,7376,6371,9206,7392,7651,8623,11037,12055,9450,7624,7935],
    invested: [1061,1276,1276,1681,1771,1810,1886,1904,2198,2274,2367,2367,2431,2480,2499,2567,2658,2721,2721,2762,2802,2842,2870,2977,2977,2977,2977,3056,3056,3098,3098,3195,3310,3592,3677,3952,4127,4527,4598,4948,5121,5121,5121,5121,5121,6098,6098,6108,6451,6639,6639,7190,7456,7606,7756,8162,8162,8308,8379,9058]
  },

  // ── ESPELHO DO COINGECKO (yield de lending a lancar la) ───────────────────
  // O `holdings`/`stables` acima acompanha o SUPPLY dos protocolos: quando a AAVE
  // ou a Kamino paga juros, a qty sobe aqui na hora (a custo zero — juro e renda,
  // nao aporte). O CoinGecko nao acompanha isso sozinho: o Lucas precisa lancar
  // manualmente, como 'transferencia de entrada' com custo 0.
  //
  // Este bloco guarda a qty COMO ESTA NO COINGECKO hoje. A diferenca para o
  // `holdings` e exatamente o que falta lancar la.
  //
  // ⚡ ROTINA COMBINADA COM O LUCAS (05/09/2026): TODO FECHAMENTO DE MES eu passo
  // pra ele a soma do que precisa ser alterado no CoinGecko. O numero sai de
  //     node scripts/yield-to-mirror.js
  // e tambem aparece no card "Yield a lancar no CoinGecko" do dashboard (aba
  // Ativos), que so aparece quando ha algo pendente.
  //
  // MANUTENCAO: quando ele lancar no CoinGecko, atualizar a qty aqui para a nova
  // (igualando o holding) — o pendente zera sozinho. Se um ticker nao estiver
  // listado aqui, assume-se que CoinGecko == holding (nada pendente).
  // Base: print do CoinGecko de 05/09/2026.
  //
  // ⏸ SEGURANDO POR DECISAO DELE (31/10/2026), palavras dele: "pode segurar esses
  // valores que tem que lancar no coingecko vou lancar no final do mes pode deixar no
  // site que esta pendente". Pendente de hoje ~US$ 3,71 (ETH +0,000389 · SOL +0,03).
  // ⚠ NAO igualar o `cgMirror` ao holding antes dele CONFIRMAR que lancou: o card
  // "Yield a lancar no CoinGecko" do dashboard tem que seguir aparecendo ate la, e e
  // assim que ele pretende usar no fechamento. Igualar agora apaga a pendencia que ele
  // pediu para manter visivel.
  // O BTC (-0,000003) NAO entra nesse total: e a soma das taxas das compras (CoinGecko
  // lanca bruto, o site liquido), nunca se lanca — ver a nota do BTC abaixo.
  cgMirror: {
    // ✅ LANCADO POR ELE em 05/09/2026 ("Coloquei la no coingecko"): +0,174778 SOL
    // e +4,69 USDS entraram como transferencia de entrada, custo zero. Espelho
    // igualado ao holding -> pendente ZERO e o card do dashboard some sozinho.
    // ✅ ESPELHO EM DIA em 02/10/2026 — pendente ZERO, o card do dashboard some sozinho.
    // Ele lancou tudo em duas rodadas no mesmo dia: primeiro o acumulado de 11-29/09
    // (~US$ 25,89, fim da fase "acumulando" aberta em 11/09) e depois os ~US$ 7,99 do juro
    // de 30/09 em diante + o supply novo da Kamino do print de 02/10. Entrou como
    // transferencia de entrada datada 30/09, custo zero — a data nao entra em nenhuma conta
    // do site (so a qty e o custo) e datar no fechamento mantem o yield de setembro dentro
    // de setembro. A rotina do fechamento de mes continua valendo para o juro que vier.
    // Print do CoinGecko de 02/10/2026 — o que esta LA hoje (= holdings, os 13 conferidos):
    SOL:  33.41739132,   // ✅ LANCADO por ele em 25/12/2026 (print do portfolio): 33,12337832 + 0,294013 brutos da compra de 22/12 = 33,41739132, exato.   // print CoinGecko 11/12/2026.   // ✅ EM DIA em 05/12/2026 (print do portfolio): ele lancou as duas compras que faltavam - 0,943522 (04/12 20:26) + 1,100911 (05/12 10:20) = 2,044433 brutos. 30,02943432 + 2,044433 = 32,07386732, EXATO. Pendente agora: 0,025981959, que e o yield da Kamino MENOS as taxas das quatro ordens recentes (o CoinGecko conta o bruto, o site o liquido).   // ✅ EM DIA ate a compra de 04/12 19:47 (print do portfolio de 04/12): 29,15531532 + 0,874119 (bruto) = 30,02943432, casando na oitava casa. ⏳ As compras seguintes (0,943522 em 04/12 20:26 e 1,100911 em 05/12) estao em `cgPendingBuys`, ainda nao lancadas.   // ✅ EM DIA em 04/12/2026 (print do portfolio): ele lancou a compra de 03/12 e o espelho fechou EXATO - 27,46504132 + 1,690274 (bruto) = 29,15531532, o numero do print na casa decimal. Excesso ZERO, diferente do ETH e do BTC logo abaixo.   // ✅ EM DIA em 28/11/2026 (print do portfolio): ele lancou a COMPRA de 25/11 - os 0,74695 brutos, custo US$ 50,00, que estavam em `cgPendingBuys`. 26,718091317 + 0,74695 = 27,46504132, EXATAMENTE o que o print mostra; entrada apagada da lista de compras pendentes. Pendente agora: 0,020591 (holding 27,485632 - espelho 27,465041), tudo yield da Kamino a custo zero.   // ✅ EM DIA em 23/11/2026 (print do portfolio): ele lancou a entrada a custo zero de 0,13194913 (juro da Kamino + os 0,049959266 achados na carteira em 20/11) e o espelho passou a bater EXATO com o holding — 26,71809132 no print contra 26,718091317 aqui.
    USDS: 0,            // 305,46->0 (02/10): Lucas EXCLUIU o USDS do CoinGecko (nao vai mais comprar). Ok assim: o historico do USDS no CoinGecko ja nao tinha custo real (entrou a custo zero no reset de mar/26) e o site nao depende dele.
    ETH:  3.111291418,   // ✅ DUPLICATA RESOLVIDA em 05/12/2026 (print do portfolio): ele apagou a entrada repetida de 0,041012 E lancou a compra de 04/12 20:27 (0,036589). 3,115714418 - 0,041012 + 0,036589 = 3,111291418, batendo na NONA casa com o print. Pendente agora: 0,001399389 (holding 3,112690807 - espelho), que e juro do aWETH a custo zero.   // ⚠️ LANCADO EM DOBRO em 03/12/2026 (print de 04/12). O espelho registra o que o CoinGecko TEM, entao fica assim de proposito: o delta negativo e o alarme. Conta: espelho 3,033690418 + compra bruta 0,041012 = 3,074702418, mas o print mostra 3,115714418 - excesso de 0,04101200, exatamente a compra de 03/12 de novo. A CORRIGIR NO COINGECKO: apagar UMA das duas entradas de 0,041012 ETH (US$ 62,06) de 03/12. Mesmo caso de 21/11/2026 - ele lanca por operacao, nunca agrupado.   // ✅ ZERADO em 23/11/2026 (print do portfolio). Ele lancou a opcao A, com os dois lados separados: SAIDA de 0,00502887 de taxa de rede e ENTRADA de 0,00266916 de juro do aWETH a custo zero. O espelho caiu de 3,036050128 para **3,033690418** contra 3,033691264 do holding — restam **0,000000846** (US$ 0,0015), exatamente os arredondamentos de 4 casas que ele usou em alguns lancamentos antigos (0,0272 / 0,0499 / 0,0243 / 0,0238). Fim da divergencia do ETH; o que sobra e poeira e nao se mexe. 🔹 Separar os dois lados em vez de lancar so o liquido preserva os US$ 4,60 de juro da AAVE no historico de rendimento do CoinGecko — era o motivo de recomendar a opcao A.
    USDT: 35.34191656,   // ⚡ 25/12/2026: acompanha o holding; os 35,34 seguem na ordem limite de SOL.   // ⚡ 22/12/2026: a ordem de SOL executou e levou 17,55; sobram 35,34 reservados.   // ⚡ 22/12/2026: 52,89 reservados numa ordem limite de SOL (17,55 de 18/12 + 35,34 de 22/12). ⚠️ Ja e US$ 52,89 que o portfolio do CoinGecko NAO mostra - se a ordem demorar, vale readicionar o USDT la.   // 🔹 Espelho acompanha o holding (convencao de 23/11: o USDT foi REMOVIDO da lista do CoinGecko, entao o espelho so diz 'nada a lancar'). ⚠️ 18/12/2026: voltou a ter volume - 17,55 USDT reservados numa ordem limite de SOL. Se a ordem demorar mais de uma semana, vale readicionar o USDT no CoinGecko, senao o portfolio de la fica US$ 17,55 menor que o real.   // 🔹 Espelho acompanha o holding (convencao de 23/11: o USDT foi REMOVIDO da lista do CoinGecko, entao o espelho so diz 'nada a lancar'). ✅ 11/12/2026: voltou a ser poeira - a ordem limite de ETH foi trocada por SOL e o caixa caiu de 59,25 para 0,25. O aviso de 'readicionar o USDT no CoinGecko' nao se aplica mais.   // 🔹 Espelho acompanha o holding (convencao de 23/11: o USDT foi REMOVIDO da lista do CoinGecko, entao o espelho so diz 'nada a lancar'). ⚠️ Atencao, porque mudou de ordem de grandeza: nao e mais poeira - sao **US$ 59,25 reservados numa ordem limite de ETH**. Se a ordem demorar a executar, vale readicionar o USDT no CoinGecko, senao o portfolio de la fica US$ 59 menor que o real.   // 🔹 Espelho acompanha o holding, mantendo a convencao de 23/11 (o USDT foi REMOVIDO da lista do CoinGecko, entao o espelho so diz 'nada a lancar'). O print de 04/12 confirma: 10 de 10 resultados, sem USDT.   // 🔹 Espelho reajustado de 0,2464006 para 0,38969725 em 28/11/2026, mantendo a convencao de 23/11 (abaixo): o USDT foi REMOVIDO da lista do CoinGecko, entao o espelho acompanha o holding so para dizer 'nao ha nada a lancar'. O print de hoje confirma - 10 de 10 resultados, sem USDT. Por isso o +0,143297 de troco do aporte de 27/11 nao se lanca: sao US$ 0,14 de poeira num ativo que ele parou de acompanhar la.   // ✅ RESOLVIDO em 23/11/2026, mas por EXCLUSAO: em vez de lancar a saida de 99,97, ele **removeu o USDT da lista** do CoinGecko — mesmo tratamento que deu ao USDS em 02/10 e ao RDNT em 08/10. O print do portfolio confirma: o ativo nao aparece mais. 🔹 Espelho igualado ao holding (0,2464006) de proposito: nao e que o CoinGecko tenha essa quantidade (tem zero), e que **nao ha mais nada a lancar** — e isso que o `cgMirror` mede. Os 0,2464006 que ele ainda tem sao poeira (US$ 0,25) na OKX e na carteira. ⚠️ Se um dia ele voltar a usar USDT em volume, readicionar o ativo no CoinGecko e retomar o espelho de verdade.
    BTC:  0.01293311,   // ✅ LANCADO por ele em 25/12/2026 (print do portfolio): 0,01258472 + 0,00034839 brutos da compra de hoje = 0,01293311, exato.   // print CoinGecko 11/12/2026 (ele ainda nao lancou a rotacao BTC->WBTC; site 0,01213048).   // ✅ DUPLICATA RESOLVIDA em 05/12/2026 (print do portfolio). 🔹 Ele apagou a entrada de **0,00119098** (a original) em vez da de 0,00119084 (a copia com o digito trocado) - o efeito e o mesmo e nao vale mexer: sobra 0,00000014 a menos, US$ 0,006. 0,01301955 - 0,00119098 = 0,01182857, exato. O delta volta a ser NEGATIVO em -0,00004514 (~US$ 1,88): e a diferenca estrutural bruto-vs-liquido das taxas das ordens, que nunca se lanca.   // ⚠️ LANCADO EM DOBRO em 03/12/2026 (print de 04/12), igual ao ETH acima. Espelho 0,00922884 + as tres compras brutas (0,00119098 de 03/12 + 0,00107335 e 0,00033554 de 04/12) = 0,01182871, mas o print mostra 0,01301955 - excesso de 0,00119084, que e a compra de 03/12 repetida (diferenca de 1,4e-7 e arredondamento). A CORRIGIR NO COINGECKO: apagar UMA das duas entradas de 0,00119098 BTC (US$ 62,05) de 03/12. 🔹 O saldo real confere por fora: OKX 0,0110052 + 0,00077823 de WBTC on-chain = 0,01178343, que e exatamente o holding.   // ✅ EM DIA em 28/11/2026 (print do portfolio): ele lancou a COMPRA de 27/11 - os 0,00058635 brutos, custo US$ 35,96, que estavam em `cgPendingBuys`. 0,00864249 + 0,00058635 = 0,00922884, EXATAMENTE o que o print mostra; entrada apagada da lista. 🔹 O delta fica NEGATIVO em -0,00004168 (holding 0,00918716 < espelho 0,00922884): e a diferenca estrutural bruto-vs-liquido das taxas das ordens - o CoinGecko conta o bruto, o site conta o liquido. Nao se lanca nada; o card ja marca 'nao lancar'.   // ✅ DUPLICIDADE RESOLVIDA (23/11/2026, 2a tentativa): ele apagou a linha de 19 Nov 11:36AM (+0,0010163 / US$ 67,47), que era a soma das duas compras ja lancadas individualmente em 13/11 e 15/11. Na 1a tentativa ele nao achou a linha e o print ainda mostrava 0,00965879 — por isso a identificacao pela DATA (19/11 nao tem compra nenhuma, e a data do lancamento). 0,00965879 - 0,0010163 = 0,00864249. 🔹 Derivado da confirmacao dele; conferir no proximo print (Ativos devem mostrar 0,00864249 e Custo total US$ 601,48). ⏳ Restam 0,0000411 contra o site: 0,00003677 do arredondamento de 15/11 (0,0008 em vez de 0,00076323, US$ 2,20 — opcional corrigir) e 0,00000433 das taxas da OKX (estrutural, nao se corrige).
    RDNT: 0,            // 7.278,07 -> 0 (08/10): ele EXCLUIU o token do CoinGecko depois de vender tudo, mesmo
    //                     tratamento que deu ao USDS em 02/10. Espelho e holding batem em zero.
    // BTC, ADA, EIGEN, POL, ZK, XAI, ZETA, SCR: iguais ao holding, nada pendente
    // (o BTC ja inclui a compra de 08/10, que ele confirmou ter lancado).
  },

  // ── O QUE DA DIFERENCA NAO E TUDO YIELD: as COMPRAS pendentes moram aqui ──
  //
  // A diferenca holding - cgMirror tem DUAS naturezas misturadas, e elas se lancam
  // de um jeito diferente no CoinGecko:
  //
  //   YIELD  -> transferencia de entrada, CUSTO ZERO (juro de aToken, juro da
  //             Kamino, fee de pool recebida em token). Renda, nao aporte.
  //   COMPRA -> lancamento de compra, COM o custo pago. Se entrar a custo zero,
  //             o lucro do CoinGecko infla no valor inteiro da compra.
  //
  // O card do dashboard e o `yield-to-mirror` nao tinham como distinguir as duas e
  // tratavam tudo como custo zero — numa compra de US$ 50 isso vira US$ 50 de lucro
  // fantasma. Esta lista e a parte que o site SABE ser compra; o resto do delta e
  // yield por definicao.
  //
  // ⚡ COMO USAR (duas linhas de disciplina):
  //   1. Comprou e o Lucas ainda nao lancou no CoinGecko? Acrescente uma entrada
  //      aqui, com a qty BRUTA da ordem (e assim que ele lanca la) e o custo pago.
  //   2. Ele confirmou que lancou? APAGUE a entrada e atualize o `cgMirror` do
  //      token. As duas coisas juntas, sempre — senao o pendente conta em dobro.
  //
  // ⚠️ Invariante conferido por `tests/data.test.js`: a soma das compras pendentes
  // de um token NAO pode passar do delta (holding - cgMirror) dele. Se passar, ou
  // a compra ja foi lancada e ficou esquecida aqui, ou o cgMirror esta errado.
  // `qty`  = o que entrou no HOLDING (liquida, ja sem a taxa) - e ela que fecha o delta.
  // `qtyCg` = o que ele lanca NO COINGECKO (bruta da ordem), quando difere da liquida.
  //           O CoinGecko conta o bruto e o site conta o liquido; essa diferenca e a
  //           fonte dos deltas negativos estruturais que aparecem em "nao lancar".
  cgPendingBuys: [
    // - lista viva: o que foi lancado sai daqui E o cgMirror e igualado no mesmo dia.
    // ✅ VAZIA em 25/12/2026: o print do portfolio confirma as DUAS compras lancadas com a
    //    quantidade bruta (SOL 0,294013 de 22/12 e BTC 0,00034839 de hoje), na casa decimal.
  ],

  // ── APORTES EXTERNOS (dinheiro que entrou DE FORA: fiat -> cripto/stable) ──
  // SO isto conta como aporte na curva de patrimonio. Yield, juros, airdrop e
  // rotacao interna (vender X para comprar Y, fechar pool) NAO entram — mexem em
  // `invested` dos holdings, nunca aqui.
  //
  // ⚡ E AQUI QUE VOCE REGISTRA UM APORTE NOVO. Uma linha, e pronto:
  // patrimonio, ROI de destaque, TWR, CAGR, XIRR, benchmark CDI/IPCA, drawdown,
  // grafico de DCA e o hero da landing se ajustam sozinhos no proximo fechamento.
  //
  // A serie historica (wealthCurve.invested) ja embute tudo ate 08/2026; esta
  // lista cobre 09/2026 em diante. `scripts/close-month.js` soma os aportes do
  // mes que fechou e acrescenta o ponto novo.
  contributions: [
    { date:'2026-12-25', usd:17.24, note:'APORTE DE SEXTA - feito no NATAL. R$ 100,00 convertidos '
      + 'as 14:25:24 = 17,23514493 USDT, cambio 5,8021. \u26a0\ufe0f A OKX anunciou "0 DE TAXAS" '
      + 'e mesmo assim esta foi a pior entrada em semanas: o cambio piorou 2,63% contra os 5,6534 '
      + 'de 22/12, que tinham taxa de 0,100%. O custo nao sumiu - migrou da taxa explicita para o '
      + 'spread do cambio. Comparar sempre o USDT RECEBIDO por real, nunca a taxa anunciada. '
      + '\U0001f539 Virou BTC um minuto depois (rotacao). Decimo aporte de dezembro: R$ 3.300.' },
    { date:'2026-12-22', usd:35.34, note:'APORTE DA SEMANA - R$ 200,00 convertidos @ 5,6534 '
      + '(par USDT/BRL, 16:09:21) = 35,37694 USDT brutos menos 0,03537694 de taxa = 35,34156306 '
      + 'liquidos. \U0001f539 FEITO NA SEGUNDA, nao na sexta: 25/12 e Natal, entao ele antecipou. '
      + '\U0001f539 TAXA DE 0,100% - a primeira fora dos 0,400% em NOVE conversoes seguidas. '
      + '\U0001f539 O cambio cedeu pela TERCEIRA vez seguida: 5,6534 contra 5,6769 (18/12), '
      + '5,7471 (11/12) e 5,9081 (05/12) - -4,3% em duas semanas e meia. '
      + '\u23f3 Nada virou token ainda: os 35,34 entraram numa ordem limite de SOL em aberto, '
      + 'somando aos 17,55 que ja estavam esperando. Nono aporte de dezembro: R$ 3.200 no mes.' },
    { date:'2026-12-18', usd:35.09, note:'APORTE SEMANAL DA SEXTA - R$ 200,00 convertidos @ 5,6769 '
      + '(par USDT/BRL, 13:46:37) = 35,2305 USDT brutos menos 0,140922 de taxa = 35,089578 '
      + 'liquidos. Metade virou BTC dois minutos depois (rotacao); o resto ficou numa ordem limite '
      + 'de SOL em aberto. \U0001f539 DOBROU A DOSE: R$ 200 contra os R$ 100 das ultimas sextas - '
      + 'ele aumentou o aporte justamente no menor preco de BTC ja pago. \u26a0\ufe0f Taxa da OKX em '
      + '0,40% pela OITAVA vez seguida. \U0001f539 O cambio cedeu de novo: 5,6769 contra 5,7471 em '
      + '11/12 (-1,2%) e 5,9081 em 05/12 (-3,9%) - segunda queda seguida depois de seis semanas de '
      + 'alta. \U0001f539 Oitavo aporte de dezembro: R$ 3.000 no mes.' },
    { date:'2026-12-11', usd:17.33, note:'APORTE SEMANAL DA SEXTA - R$ 100,00 convertidos @ 5,7471 '
      + '(par USDT/BRL, 16:34:55) = 17,40008 USDT brutos menos 0,06960032 de taxa = 17,33047968 '
      + 'liquidos. Virou BTC um minuto depois (rotacao). \u26a0\ufe0f Taxa da OKX em 0,40% pela '
      + 'SETIMA vez seguida. \U0001f539 O CAMBIO CEDEU: 5,7471 hoje contra 5,9081 em 05/12 '
      + '(-2,7%), a primeira queda depois de seis semanas subindo. Ainda assim os mesmos R$ 100 '
      + 'rendem 17,40 USDT contra 19,68 em 23/10 (-11,6%). \U0001f539 Setimo aporte de dezembro: '
      + 'R$ 2.800 no mes, muito acima da regua semanal de R$ 50.' },
    { date:'2026-12-05', usd:118.01, note:'APORTE EM FIAT - R$ 700,00 convertidos @ 5,9081 (par '
      + 'USDT/BRL, 10:18:25) = 118,4814 USDT brutos menos 0,4739256 de taxa = 118,0074744 '
      + 'liquidos. Metade virou SOL dois minutos depois (rotacao); o resto ficou numa ordem '
      + 'limite de ETH em aberto. \u26a0\ufe0f Taxa da OKX em 0,40% pela SEXTA vez seguida (R$ 2,80 '
      + 'nesta) e o cambio furou os 5,90: 5,9081 hoje contra 5,78 ontem (+2,2% em um dia) e '
      + '5,0822 em 23/10 (+16,3% em seis semanas). Os mesmos R$ 100 que rendiam 19,68 USDT em '
      + 'outubro hoje rendem 16,93 - 14% menos dolar. \U0001f539 Sexto aporte em tres dias: R$ 2.000 '
      + 'em 03-04/12 + R$ 700 hoje = **R$ 2.700**, vinte e sete vezes a regua semanal.' },
    { date:'2026-12-04', usd:103.39, note:'TERCEIRO APORTE DO DIA - R$ 600,00 convertidos @ 5,78 '
      + '(par USDT/BRL, 20:14:50) = 103,80623 USDT brutos menos 0,41522492 de taxa = 103,39100508 '
      + 'liquidos, divididos em duas compras doze minutos depois: SOL @ US$ 57,15 (53,92) e ETH @ '
      + 'US$ 1.416 (51,81). Rotacao nas duas, nao somam aqui. \U0001f539 Em UM dia ele aportou R$ 100 + '
      + 'R$ 600 + R$ 600 = R$ 1.300 e comprou BTC duas vezes, SOL duas vezes e ETH uma - sempre '
      + 'em degrau mais baixo que a compra anterior.' },
    { date:'2026-12-04', usd:105.06, note:'SEGUNDO APORTE DO DIA - R$ 600,00 convertidos @ 5,6882 '
      + '(par USDT/BRL, 15:36:42) = 105,48338 USDT brutos menos 0,42193352 de taxa = 105,06144648 '
      + 'liquidos. Dividido quase ao meio: US$ 52,53 viraram BTC as 15:59 (rotacao) e US$ 52,53 '
      + 'ficaram RESERVADOS numa ordem limite de SOL ainda em aberto. \u26a0\ufe0f Taxa da OKX em 0,40% '
      + 'pela QUARTA vez seguida - a politica mudou, nao e mais ruido. \U0001f539 Quarto dia de aporte '
      + 'em 48 horas: R$ 1.300 em 03/12 + R$ 100 de manha + R$ 600 agora = **R$ 2.000 em dois '
      + 'dias**, vinte vezes a regua semanal. Ele esta aportando na queda - o BTC caiu 6% entre a '
      + 'compra da manha e a da tarde do MESMO dia.' },
    { date:'2026-12-04', usd:17.47, note:'APORTE SEMANAL DA SEXTA - R$ 100,00 convertidos @ 5,699 '
      + '(par USDT/BRL, 09:51:40) = 17,54509 USDT brutos menos 0,07018036 de taxa = 17,47490964 '
      + 'liquidos, que viraram BTC 44 segundos depois (rotacao, nao soma aqui). \u26a0\ufe0f O REAL '
      + 'CAIU DE NOVO: 5,699 hoje contra 5,6176 ontem (+1,45% em UM DIA) e 5,0822 em 23/10 (+12,1% '
      + 'em seis semanas). Os mesmos R$ 100 renderam 17,47 USDT contra 19,68 ha seis semanas - 11,2% '
      + 'menos dolar pelo mesmo dinheiro, e a regua dele e em REAIS. \u26a0\ufe0f Taxa da OKX em 0,40% '
      + 'pela terceira vez seguida (R$ 0,40 nesta): zero nas oito primeiras conversoes, 0,10% em '
      + '27/11, 0,40% em 03/12 (duas) e hoje. Nao e mais ruido - a politica mudou. \U0001f539 Com os '
      + 'R$ 1.300 de ontem, R$ 1.400 em 48 horas.' },
    { date:'2026-12-03', usd:124.11, note:'SEGUNDO APORTE EM FIAT DO MESMO DIA - R$ 700,00, 18 '
      + 'minutos depois dos R$ 600. Somando os dois, 03/12 recebeu R$ 1.300 em fiat: TREZE VEZES '
      + 'a regua semanal, de longe o maior dia de aporte desde o inicio da regra. Convertidos @ '
      + '5,6176 (09:20:55) = 124,60837 USDT brutos menos 0,49843348 de taxa = 124,109937 liquidos, '
      + 'gastos INTEIROS em duas compras de ~US$ 62: ETH @ 1.513,21 e BTC @ 52.100 (rotacao, nao '
      + 'somam aqui). \u26a0\ufe0f Taxa da OKX em 0,40% de novo, a terceira leitura seguida acima de '
      + 'zero. Agora com tres pontos: R$ 200 -> 0,1%, R$ 600 -> 0,4%, R$ 700 -> 0,4%. A hipotese de '
      + 'escalonamento por valor ganhou forca; testar num aporte pequeno. \U0001f539 Comprou no dia '
      + 'em que BTC caiu 14,5% e ETH 11,3% em 24h - o comportamento anticiclico do playbook.' },
    { date:'2026-12-03', usd:106.34, note:'APORTE EM FIAT - R$ 600,00, SEIS VEZES a regua semanal de '
      + 'R$ 100 e o maior aporte desde o inicio da regra (09/10). Convertidos @ 5,6195 (par USDT/BRL, '
      + '09:07:06) = 106,77106 USDT brutos menos 0,42708424 de taxa = 106,343976 liquidos. '
      + '\u26a0\ufe0f A TAXA DA OKX SUBIU DE NOVO: 0,40% hoje contra 0,10% em 27/11 e ZERO nas oito '
      + 'conversoes anteriores. Nesta operacao custou R$ 2,40. Duas altas seguidas nao sao ruido - '
      + 'conferir no proximo aporte se e escalonada por valor (R$ 200 pagou 0,1%, R$ 600 pagou 0,4%) '
      + 'ou se a corretora mudou a politica; se for o caso, vale comparar com outra corretora. '
      + 'Lancado o LIQUIDO: a taxa nunca chegou a existir no portfolio. Cambio 5,6195 (+1,5% vs '
      + '5,5348 de 27/11). Virou SOL tres minutos depois (rotacao, nao soma aqui).' },
    { date:'2026-11-27', usd:36.10, note:'aporte DCA SEMANAL - COBRE DUAS SEXTAS (20/11 e 27/11). '
      + 'R$ 200,00 convertidos @ 5,5348 (par USDT/BRL, 10:57:57) = 36,135 USDT brutos, '
      + 'MENOS 0,036135 de taxa = 36,098865 liquidos. \u26a0\ufe0f PRIMEIRA VEZ QUE A OKX COBRA TAXA '
      + 'NESSA CONVERSAO (0,1%): as 8 anteriores foram com taxa ZERO. Se virar padrao, custa '
      + '~R$ 10/ano na regua de R$ 100/semana - pouco, mas vale conferir no proximo aporte. '
      + 'Lancado o LIQUIDO: a taxa nunca chegou a existir no portfolio. Em 20/11 ele pulou de '
      + 'proposito (dolar a R$ 6,00); hoje @ 5,5348 e -7,8% de cambio, e o BTC caiu 11,2% desde '
      + '13/11 - esperar pagou nas duas pontas. Virou BTC 29 minutos depois (rotacao, nao soma aqui).' },
    { date:'2026-11-13', usd:17.47, note:'aporte DCA SEMANAL (sexta, 4a consecutiva: 23/10, 30/10, 06/11, 13/11) — R$ 100,00 convertidos em USDT na OKX @ 5,724 (par USDT/BRL, 12:40:00, taxa ZERO), 17,4703 USDT recebidos, e 3h53 depois viraram 0,00025206 BTC liquidos @ US$ 69.036,20. FIAT -> CRIPTO = dinheiro de fora, aporte de verdade; a compra de BTC e so a rotacao seguinte. ⚠️ Cambio 5,724, o pior da serie: os mesmos R$ 100 renderam 17,47 contra 19,68 em 23/10. Tambem lancado em ferramentas.html -> FISCAL_ENTRADAS (BRL).' },
    { date:'2026-11-06', usd:17.89, note:'aporte DCA SEMANAL (sexta, regua cumprida) — R$ 100,00 convertidos em USDT na OKX @ 5,5906 (par USDT/BRL, 14:49:14), taxa ZERO, 17,88726373 USDT recebidos. FIAT -> CRIPTO = dinheiro de fora, aporte de verdade. ⏳ Diferente das semanas anteriores, o USDT NAO virou BTC no mesmo minuto: ele deixou uma ordem de compra em aberto e avisa quando bater. Ate la os 17,89 ficam como caixa em USDT; quando a ordem executar e ROTACAO, nao aporte novo. ⚠️ Cambio: 5,5906 contra 5,4924 em 30/10 e 5,0822 em 23/10 — o real caiu 10% em tres semanas e o aporte em dolar encolheu de 19,68 para 17,89.' },
    { date:'2026-10-30', usd:18.21, note:'aporte DCA SEMANAL (sexta, regua cumprida) — R$ 100,00 convertidos em USDT na OKX @ 5,4924 (par USDT/BRL, 14:19:14), taxa ZERO, 18,20684 USDT recebidos. FIAT -> CRIPTO = dinheiro de fora, aporte de verdade. Virou 0,00023548 BTC liquido 7 minutos depois (14:26:01, preco 77.244), mas essa compra e ROTACAO: o aporte ja foi contado aqui. ⚠️ CAMBIO: 5,4924 contra 5,0822 em 23/10 — o real caiu 8,1% na semana, entao os mesmos R$ 100 renderam US$ 18,21 em vez de 19,68. A OKX mostra o lado BRL como US$ 18,41 (comercial ~5,432): ~1,2% de spread, melhor que os 2,9% de 16/10. Tambem lancado em ferramentas.html -> FISCAL_ENTRADAS (BRL).' },
    { date:'2026-10-16', usd: 19.40, note:'aporte DCA SEMANAL — R$ 100,00 convertidos em USDT na OKX @ 5,1555 (par USDT/BRL, 16:32:30), taxa ZERO, 19,39657 USDT recebidos. Virou 0,00023814 BTC dois minutos depois (16:34:29, preco 81.450) — rotacao, ja contado aqui. ⚠️ LANCADO COM ATRASO, em 23/10: o review de 16/10 rodou ANTES desta operacao e o caderno registrou "aporte ainda nao feito"; a divergencia so apareceu no review seguinte, pelo BTC do CoinGecko. LICAO: o review de sexta pode sair antes do aporte — conferir o extrato da OKX no review seguinte, nao so o print do dia. OBS: a OKX mostra o lado BRL desta conversao como US$ 19,97 (cambio comercial ~5,0075) contra os 19,39657 USDT entregues @ 5,1555 — ~2,9% de spread embutido, mesmo com "taxa zero". O aporte entra pelo USDT recebido, que e a medida do site.' },
    { date:'2026-10-23', usd: 19.68, note:'aporte DCA SEMANAL — R$ 100,00 convertidos em USDT na OKX @ 5,0822 (par USDT/BRL, 16:06:21), taxa ZERO, 19,67667291 USDT recebidos. FIAT -> CRIPTO = dinheiro de fora, aporte de verdade. Virou 0,0002417 BTC 44 segundos depois (16:07:05, preco 81.409,30), mas essa compra e rotacao: o aporte ja foi contado aqui. Dobro da regua combinada (R$ 50) — o "podendo ser mais ou menos" e dele, so a sexta nao pode passar em branco. A sexta anterior (16/10) passou em branco. Tambem lancado em ferramentas.html -> FISCAL_ENTRADAS (BRL), junto com o de 09/10 que faltava la.' },
    { date:'2026-10-09', usd:  9.86, note:'aporte DCA SEMANAL (o 1o da regra nova) — R$ 50,00 convertidos em USDT na OKX @ 5,0686 (par USDT/BRL, 13:49:47), taxa ZERO, 9,86463 USDT recebidos. FIAT -> CRIPTO = dinheiro de fora, aporte de verdade. Virou 0,00011905 BTC 4 minutos depois (13:53), mas essa compra e rotacao: o aporte ja foi contado aqui. ⚡ REGRA NOVA combinada neste dia: aportar toda SEXTA-FEIRA, ~R$ 50 — CONFIRMADO por ele que sao 50 REAIS, nao dolares ("e 50 reais mesmo, pode cobrar assim"). O valor pode variar na semana; o que nao pode e a sexta passar em branco. Ver a rotina 2 no CLAUDE.md — ele pediu para ser cobrado.' },
    { date:'2026-10-05', usd: 79.12, note:'aporte DCA — R$ 400,00 convertidos em USDT na OKX @ 5,0558 (par USDT/BRL, ordem 398...010). FIAT -> CRIPTO = dinheiro de FORA, por isso entra aqui. Tambem lancado em ferramentas.html -> FISCAL_ENTRADAS (BRL).' },
    // { date:'2026-09-15', usd: 250, note:'DCA mensal SOL' },
    //
    // RECEBIDOS EM CRIPTO (nao passaram por fiat/corretora). Sao entradas de FORA
    // do portfolio: nao foram gerados pela operacao DeFi, entao nao podem contar
    // como performance. Decisao do Lucas em 09/09/2026 — registrar como
    // contribuicao, com a nota preservando que a origem foi trabalho, nao DCA.
    // ⚠️ Datas anteriores a 09/2026: `close-month.js` so aplica `contributions` a
    //    meses NOVOS (ver linha 114 do script — `invested` de mes existente e
    //    manual). Por isso o efeito destas ja foi somado A MAO em
    //    wealthCurve.invested: +221 de 01/26 em diante (os dois de janeiro),
    //    +285 de 04/26 em diante e +46 em 08/26.
    //    NAO somar de novo. Estao aqui para rastreabilidade e para o IR.
    // VERIFICACAO DOS DOIS DE JANEIRO (09/09/2026): o print 'USDT COINGECKO.png'
    //    mostra o historico COMPLETO do USDT (5 transacoes) e NAO tem nada de
    //    janeiro — a posicao no CoinGecko so comeca em 14/03/2026, com uma
    //    'transferencia de entrada' de 1.652,11 a CUSTO ZERO. Esse valor e o saldo
    //    do aUSDT da AAVE V3 (1.650,57 no fim de fev + 1,54 de juros), entao os dois
    //    pagamentos ESTAO ali dentro em quantidade — mas entraram sem custo e sem
    //    subir o capital aportado. Caminho provado pelo transactions_aave.csv:
    //    22/01 Supply 75,176145 USDT direto; 16/01 Supply 145,214452 USDe, sacado em
    //    20/01 e convertido, virando parte do Supply de 1.649,538907 USDT.
    { date:'2026-01-16', usd: 145.62, note:'recebido — pagamento de trabalho em USDT (nao DCA); de 0x0a91…09a0, virou 145,21 USDe e foi pro supply da AAVE V3 no mesmo dia' },
    { date:'2026-01-22', usd:  75.18, note:'recebido — pagamento de trabalho em USDT (nao DCA); de 0x0a91…09a0, supply direto na AAVE V3 no mesmo dia' },
    { date:'2026-04-24', usd: 285.40, note:'recebido — pagamento de trabalho em USDT (nao DCA); de 0x0a91…09a0 via carteira 0x8311, foi direto pro supply da AAVE no mesmo dia' },
    { date:'2026-08-27', usd:  46.10, note:'recebido — pagamento externo em USDC (nao DCA); entrou direto para abater divida na Kamino' },
  ],

  // ── ACUMULACAO DE TOKENS (ETH/SOL ganhos, nao comprados) ────────────────────
  // Desde 11/09/2026 o total e MEDIDO, nao estimado — lendingSnapshot() (no fim deste
  // arquivo) soma:
  //   · poolsETH / poolsSOL — fees de pool recebidas em ETH/SOL (Diario DeFi). Historico
  //     FECHADO: so muda se uma pool nova pagar fee em ETH/SOL que fique no holding.
  //   · ethLendingV3 — juro do WETH na AAVE V3 (abr/25–mar/26), ESTIMADO e congelado:
  //     ele virou principal na migracao para a V4 (01/04/2026), nao da para isolar on-chain.
  //   · juro retido AO VIVO = supply − principals (AAVE V4 WETH e Kamino SOL). O principal
  //     da Kamino vem do CSV da obrigacao INTEIRA (K1–K4), entao supply − principal = juro
  //     da vida inteira em SOL, inclusive o que foi sacado em 2025. Confere com o
  //     'Interest Earned' da Kamino (~$164 ≈ 1,30 SOL x preco medio + 4,5 USDS).
  // `history` = serie mensal ESTIMADA do Diario (out/24–abr/26), congelada. De jul/26 em
  // diante os pontos saem do networth-history.json (campo defi.accEth/accSol do snapshot
  // diario) — NAO editar a mao. Mai–jun/26 ficam sem ponto: nao ha principal confiavel
  // da Kamino nessas datas (o CSV da pasta vai so ate fev/26).
  tokenAccumulation: {
    poolsETH: 0.0700, poolsSOL: 2.070, ethLendingV3: 0.0158,
    history: {
      labels: ['Out/24','Nov/24','Dez/24','Jan/25','Fev/25','Mar/25','Abr/25','Mai/25','Jun/25','Jul/25','Ago/25','Set/25','Out/25','Nov/25','Dez/25','Jan/26','Fev/26','Mar/26','Abr/26'],
      eth:    [0.011,0.023,0.029,0.032,0.034,0.035,0.038,0.040,0.042,0.045,0.048,0.053,0.061,0.067,0.072,0.075,0.080,0.085,0.088],
      sol:    [0.000,0.000,0.000,0.514,1.182,1.655,1.727,1.768,1.809,1.851,1.892,1.933,2.056,2.179,2.334,2.426,2.508,2.560,2.600]
    }
  },

  // ── HISTÓRICO DE POOLS — FONTE ÚNICA (movido de pools.html em 15/09/2026) ──
  // Antes havia a lista POOLS em pools.html (32 pools) e outra, à mão, em relatorio.html
  // (POOLS_DATA, 17 linhas agregadas) — divergiam: o PDF somava fees $2.369 e resultado −$881
  // contra $2.466 / −$794 reais, e dizia "27 pools". As duas páginas leem daqui agora.
  // ⚡ FECHOU UMA POOL? Acrescente UMA entrada aqui; pools.html e o relatório acompanham sozinhos.
  //    Invariante (tests/data.test.js): result = fees − il. Datas em DD/MM/AAAA.
  poolHistory: [
    // ⚡ POOL ATIVA — a entrada aqui e o que faz o contador de pools ativas, o P&L YTD e os
    // graficos de pools.html a enxergarem (`defi.uniswapV3` sozinho nao entra nesses calculos).
    { pair:'ETH/USDC v4', net:'Ethereum', open:'29/10/2026', close:'10/11/2026', days:12,
      capital:743.12, fees:46.46, il:57.61, result:-11.15, status:'closed', lvr:0, fcr:190.2, invGrowth:-1.5,
      obs:'FECHADA 10/11/2026 com o ETH em 2.090,33, abaixo do piso do range - ele esperou as 24h da regra, viu que nao voltava perto e desmontou. Voltaram 0,3384 ETH + 24,00 USDC: posicao 685,51 (0,328 ETH, 100% convertida) + taxas 22,46 em ETH e 24,00 em USDC. IL 57,61 contra 46,46 de taxa = liquido -11,15 em 12 dias (-1,5%), com FEE APR REAL de 190,2% a.a. A pool pagou MUITA taxa; o ETH so caiu mais rapido. Os 2,35 USDC de reward do painel nao vieram na tx (claim separado, pendente). | Pool de COMPRA (inversao da saida gradual): entra 100% USDC e vira ETH conforme o preco CAI dentro do range 2.190,79-2.347,75. Montada com 755,119968 USDT sacados da AAVE (todo o supply, tx 0x73ed...1a04) -> 742,37 USDC na Velora -> 743,12 USDC na pool (os 0,75 a mais sao a sobra de USDC da quitacao de 23/10, que estava fora da contabilidade). Abriu FORA DO RANGE por cima (market 2.348,87 > max 2.347,75): 0% ETH / 100% USDC, sem taxa ate o ETH recuar. APR do painel: 72,09% total = 50,25% de taxa (24h) + 21,85% de reward em USDC. O swap USDT->USDC custou 1,58% (US$ 11,91) — caro para stable->stable, segunda vez seguida; ver nota em defi.uniswapV3. Mesma tese do ciclo de 26/08 que fechou 0 a 0, mas agora o range comeca logo abaixo do mercado em vez de acima.' },

    // ── 2026 ──
    { pair:'ETH/USDC 0.3%',  net:'Base',     open:'30/01/2026', close:'24/02/2026', days:25,  capital:453,  fees:16,   il:0,   result:16,   status:'closed', lvr:0,    fcr:52.8,  invGrowth:3.5  },
    { pair:'SOL/USDT 0.01%', net:'Solana',   open:'29/01/2026', close:'07/02/2026', days:9,   capital:25,   fees:1,    il:0,   result:1,    status:'closed', lvr:0,    fcr:161.1, invGrowth:4.0  },
    // ── 2025 ──
    { pair:'ETH/USDT 0.05%', net:'Arbitrum', open:'17/10/2025', close:'30/01/2026', days:105, capital:277,  fees:34,   il:0,   result:34,   status:'closed', lvr:0,    fcr:42.7,  invGrowth:12.3 },
    { pair:'SOL/USDC 0.04%', net:'Solana',   open:'19/10/2025', close:'20/01/2026', days:93,  capital:660,  fees:23,   il:0,   result:23,   status:'closed', lvr:0,    fcr:13.7,  invGrowth:3.5  },
    { pair:'XAI/WETH 0.3%',  net:'Arbitrum', open:'01/07/2025', close:'29/08/2025', days:60,  capital:35,   fees:7,    il:21,  result:-14,  status:'closed', lvr:3.0,  fcr:121.9, invGrowth:-40  },
    { pair:'SOL/GRIFT 2%',   net:'Solana',   open:'15/02/2025', close:'05/05/2025', days:80,  capital:780,  fees:1389, il:2899, result:-1510,status:'closed', lvr:0.36, fcr:815.7, invGrowth:-193, obs:'Token GRIFT foi a zero. Início: 4 SOL (~$3k). Taxas $1389 mas IL -$2900. Erro: acumulou mais que deveria, ficou preso em tendência baixa.' },
    { pair:'XAI/WETH 0.3%', net:'Ethereum', open:'10/01/2025', close:'28/01/2025', days:18,  capital:30,   fees:7,    il:10,  result:-3,   status:'closed', lvr:1.4,  fcr:473.1, invGrowth:-10, obs:'0.009 ETH entrada. Bom APR após queda. 24/01 saiu do range, remontagem com taxas XAI no compound. Token caiu demais, desmontada.' },
    // ── 2024 ──
    { pair:'MSTR/ETH 1%',    net:'Ethereum', open:'22/11/2024', close:'04/12/2024', days:13,  capital:260,  fees:36,   il:0,   result:36,   status:'closed', lvr:0,    fcr:390.1, invGrowth:13.8, obs:'Segunda posição MSTR. Resultado final +$36 em 13 dias.' },
    { pair:'MSTR/ETH 1%',    net:'Ethereum', open:'24/10/2024', close:'22/11/2024', days:29,  capital:395,  fees:36,   il:0,   result:36,   status:'closed', lvr:0,    fcr:115.1, invGrowth:9.1,  obs:'0.152 ETH + 3.77 MSTR entrada. APR 1100%→800%. Saiu do range em 6 dias. Remontagem 30/10. Fora no FDS, remontagem 22/11.' },
    { pair:'ARB/USDT 0.3%',  net:'Arbitrum', open:'01/10/2024', close:'18/11/2024', days:48,  capital:628,  fees:73,   il:0,   result:73,   status:'closed', lvr:0,    fcr:88.0,  invGrowth:11.6, obs:'Final: 307 USDT + 177 ARB. Taxas: $73 bruto. Gas $5.74. ARB/USDC tinha APR mais alto, migrou.' },
    { pair:'PEANUT/ETH 1%',  net:'Ethereum', open:'10/11/2024', close:'20/11/2024', days:10,  capital:300,  fees:0,    il:243, result:-243, status:'closed', lvr:0,    fcr:0,     invGrowth:-81,  obs:'Projeto SCAM. Altas taxas de gas: $22 montagem + $72 desmontagem. Ficou doente após montar, não conseguiu acompanhar.' },
    { pair:'PENG/ETH 1%',    net:'Ethereum', open:'08/06/2024', close:'20/07/2024', days:42,  capital:260,  fees:0,    il:72,  result:-72,  status:'closed', lvr:0,    fcr:0,     invGrowth:-27,  obs:'Token PENG caiu demais. Pool já em lucro mas mercado reverteu. IL consumiu resultado.' },
    { pair:'XAI/ETH 0.3%',   net:'Ethereum', open:'17/06/2024', close:'30/07/2024', days:43,  capital:100,  fees:3,    il:0,   result:3,    status:'closed', lvr:0,    fcr:25.4,  invGrowth:3,    obs:'Mercado caindo muito, remontou para capitalizar taxas. IL em XAI, continuou remontando. Saiu 12% pra baixo 30/06.' },
    { pair:'RDNT/ETH 0.3%',  net:'Arbitrum', open:'11/06/2024', close:'21/07/2024', days:40,  capital:1200, fees:42,   il:0,   result:42,   status:'closed', lvr:0,    fcr:32.0,  invGrowth:3.5,  obs:'Final: 7038.01 RDNT + 0.0016 ETH. Objetivo 7000 RDNT cumprido. 21/07 fechada após mercado cair.' },
    { pair:'RDNT/ETH 0.3%',  net:'Arbitrum', open:'18/05/2024', close:'11/06/2024', days:24,  capital:1500, fees:55,   il:0,   result:55,   status:'closed', lvr:0,    fcr:55.9,  invGrowth:3.7,  obs:'Final: 6952.68 RDNT + 0.0074 ETH. Taxas: 137.27 RDNT + 0.0074 ETH. Saiu +8% do range, remontagem.' },
    { pair:'PENG/SOL 2%',    net:'Solana',   open:'13/03/2024', close:'02/04/2024', days:20,  capital:50,   fees:3,    il:8,   result:-5,   status:'closed', lvr:2.7,  fcr:109.5, invGrowth:-10,  obs:'Token PENG (Solana) caiu 24%. $20 de taxas em 2 dias. Range 174% pra cima. Só caindo depois, fechada.' },
    { pair:'RDNT/ETH 0.3%',  net:'Arbitrum', open:'06/02/2024', close:'01/03/2024', days:23,  capital:2035, fees:85,   il:0,   result:85,   status:'closed', lvr:0,    fcr:66.4,  invGrowth:4.2,  obs:'$85.25 de taxas (+3.48% vs hold). Compound: 114.23 RDNT + 0.0133 ETH. Saiu do range 5%, remontagem 06/03.' },
    { pair:'ARB/USDT 0.3%',  net:'Arbitrum', open:'15/12/2023', close:'28/02/2024', days:75,  capital:628,  fees:22,   il:0,   result:22,   status:'closed', lvr:0,    fcr:17.1,  invGrowth:3.5,  obs:'Final: 307.49 USDT + 177.90 ARB. Taxas: 36.36 USDT + 12.89 ARB. Gas $5.74. APR 300%+.' },
    { pair:'RDNT/ETH 0.3%',  net:'Arbitrum', open:'05/01/2024', close:'05/02/2024', days:31,  capital:2035, fees:30,   il:0,   result:30,   status:'closed', lvr:0,    fcr:17.4,  invGrowth:1.5,  obs:'6313 RDNT entrada (~$2035). Aprovação ETF BTC spot. Saiu do range após 11 dias. Dias normais $10-14 de taxas.' },
    // ── 2023 ──
    { pair:'RDNT/ETH 0.3%',  net:'Arbitrum', open:'19/06/2023', close:'27/06/2023', days:8,   capital:957,  fees:90,   il:0,   result:90,   status:'closed', lvr:0,    fcr:163.3, invGrowth:9.4,  obs:'Primeira pool RDNT. Mono ativo. Grandes taxas em período curto. APR excepcional.' },
    { pair:'ARB/USDC 0.05%', net:'Arbitrum', open:'05/07/2023', close:'02/01/2024', days:181, capital:884,  fees:155,  il:0,   result:155,  status:'closed', lvr:0,    fcr:35.2,  invGrowth:17.5, obs:'25 dias iniciais: +11.55 ARB + 13.88 USDC = $27.51. Ampliada com 157 ARB + 237 USDC. Total fees $155. ROI ~20%.' },
    { pair:'MATIC/USDC 0.05%',net:'Polygon', open:'05/07/2023', close:'03/10/2023', days:90,  capital:67,   fees:5,    il:0,   result:5,    status:'closed', lvr:0,    fcr:30.3,  invGrowth:7.5,  obs:'MATIC 70.42 + USDC $19.91. Range 0.6579~0.700. APY 50-60%/mês. Saiu range +1.98 MATIC + 0.95 USDC. Mudou estratégia em outubro.' },
    { pair:'ARB/USDC 0.05%', net:'Arbitrum', open:'21/07/2023', close:'26/07/2023', days:5,   capital:900,  fees:180,  il:0,   result:180,  status:'closed', lvr:0,    fcr:1460,  invGrowth:20,   obs:'Melhor FCR de todas as pools. 5 dias altíssimo volume ARB. Saiu do range em FOMO.' },
    { pair:'ETH/USDC 0.05%', net:'ZkSync',   open:'21/08/2023', close:'20/10/2023', days:60,  capital:159,  fees:12,   il:0,   result:12,   status:'closed', lvr:0,    fcr:46.0,  invGrowth:7.5,  obs:'APY 700%→1200%. 0.014 ETH + $33.58 USDC inicial, ampliado para $159 após $1 em 2 dias. Encerrada 20/10.' },
    { pair:'ETH/USDC 0.05%', net:'Arbitrum', open:'01/08/2023', close:'26/03/2024', days:209, capital:1014, fees:22,   il:0,   result:22,   status:'closed', lvr:0,    fcr:3.8,   invGrowth:2.2,  obs:'Pool longa com pouco volume. ETH deu grande valorização, pool deslizou em ranges. Final: 0.148 ETH + 30.95 USDC.' },
    { pair:'RDNT/ETH 0.3%',  net:'Arbitrum', open:'06/12/2023', close:'27/12/2023', days:21,  capital:884,  fees:90,   il:0,   result:90,   status:'closed', lvr:0,    fcr:177.5, invGrowth:10.2, obs:'3345.90 RDNT entrada ($883.69). Mono ativo RDNT. 08/12: +48 RDNT + 0.0058 WETH. Mercado disparou 11/12, saiu do range. Compound 273.52 RDNT.' },
    // ── ATIVA ──
    { pair:'WETH/USDC 0.3%', net:'Base', open:'24/02/2026', close:'03/06/2026', days:99,  capital:365, fees:22.28, il:6.55, result:15.73, status:'closed', lvr:0,   fcr:30.9,  invGrowth:-0.57, obs:'Saiu do range em 03/06 com preço $1.821,67 < min $1.855,72 (100% WETH). Coletadas taxas e encerrada. Fee APR 32% realizado. il = fees − result (Revert 03/06).' },
    // ── fechada 14/07/2026 — remontada na Robinhood ──
    { pair:'WETH/USDC 0.3%', net:'Base', open:'03/06/2026', close:'14/07/2026', days:41, capital:329, fees:8.62, il:0, result:8.62, status:'closed', lvr:0, fcr:23.3, invGrowth:0, obs:'Desmontada 14/07/2026: remove liquidity → 0.1717 ETH + 47.22 USDC; USDC trocado por 0.0255 ETH (Uniswap V4); ~0.197 ETH bridgeado (Across V2) p/ a Robinhood Chain e remontado lá. Entrou 100% WETH na queda, acumulou ETH. Result = fees (valorização do ETH pertence ao holding, não à pool); fees ≈ última leitura uncollected.' },
    // ── fechada 07/08/2026 — reaberta na mesma pool (tentativa de migrar p/ v4 falhou) ──
    { pair:'WETH/USDG 0.01%', net:'Robinhood', open:'14/07/2026', close:'07/08/2026', days:24, capital:343, fees:13.04, il:0, result:13.04, status:'closed', lvr:0, fcr:37.6, invGrowth:0, obs:'Remontagem na Robinhood Chain (bridge Across V2 da Base, entrada 0.183 ETH ≈ $340). Fechada 07/08/2026: pooled $349,15 + fees $13,04 = ~$362,19 realizado. Lucas tentou migrar p/ outra pool v4, não conseguiu abrir, e reabriu a mesma pool v3. Result = fees (valorização do ETH pertence ao holding, não à pool).' },
    // ── ATIVA ──
    { pair:'WETH/USDG 0.01%', net:'Robinhood', open:'07/08/2026', close:'24/08/2026', days:17, capital:388.06, fees:5.28, il:0, result:5.28, status:'closed', lvr:0, fcr:29.2, invGrowth:0, obs:'Reaberta 07/08/2026 na mesma pool v3 WETH/USDG (Robinhood), range $1.852,38-$2.166,83, com o proveniente do ciclo anterior (entrou 0,150 WETH + 76,55 USDG = $364,28). 20/08: taxas COLETADAS ($5,28, swap 0,0023 ETH -> 5,28 USDG) e reaportadas junto com $18,50 da venda de ETH de fee antiga = +$23,78 mono-ativo (capital 364,28 -> 388,06). Print Uniswap 20/08: $413,05 = 0 WETH + 413,05 USDG, fora do range por cima (ETH ~$2.283 > max $2.166,83) -> saida gradual ETH->USDG COMPLETA, preco medio de venda ~$2.003. ENCERRADA 24/08 (segunda): o preco nao voltou ao range no fim de semana, o Lucas decidiu remontar e viu APR maior na BASE, entao desmontou aqui e fez bridge para a Base (ver linha seguinte). Saiu ~$413,05 e chegou $411,63 na Base (~$1,4 de bridge).' },
    { pair:'WETH/USDC 0.3%', net:'Base', open:'24/08/2026', close:'26/08/2026', days:2, capital:411.63, fees:0.80, il:0, result:0.80, status:'closed', lvr:0, fcr:35.5, invGrowth:0, obs:'Desvio de 2 dias para a Base atras de APR maior (fee tier 0,3% contra 0,01% da Robinhood). Print Uniswap 24/08: Position $411,63 = 0 WETH + 411,63 USDC (100% stable), range $2.208,39-$2.460,24, market $2.475,07 - ja entrou FORA do range por cima (0,6%), esperando o ETH cair para dentro e comprar. Desmontada 26/08 recolhendo $412 (dos quais $0,80 de fees) e o valor voltou por bridge para a Robinhood com $410. VEREDITO: o APR maior nao se materializou - $0,80 de fees em 2 dias contra ~$3,4 de atrito nas duas travessias de bridge = trecho LIQUIDO NEGATIVO (~-$2,6), e o range montado na Base ($2.208-$2.460) e praticamente identico ao que ele remontou de volta na Robinhood ($2.208-$2.464). Licao: fee tier maior nao significa APR realizado maior - em WETH/USDC na Base o 0,3% concorre com muita liquidez e recebe menos roteamento de volume.' },
    { pair:'WETH/USDG 0.01%', net:'Robinhood', open:'26/08/2026', close:'28/08/2026', days:2, capital:410, fees:0, il:0, result:0, status:'closed', lvr:0, fcr:0, invGrowth:0, obs:'FECHADA SEM GERAR TAXA NENHUMA. Ciclo aberto 26/08 com os $410 que voltaram da Base, range NOVO $2.207,95-$2.464,17, 100% USDG e ja fora do range por cima (market $2.465,15, 0,04% acima do teto). A ideia era a INVERSAO da estrategia — entrada gradual USDG->ETH, comprando na descida (tese de capitulacao ate outubro) — mas o ETH nunca recuou para dentro do range enquanto a posicao existiu. Fonte do encerramento: Diario DeFi do Notion, secao \"ETH/USDG 0.1% (ROBINHOOD) FECHADA 0 A 0\", ultimo callout: \"Pensei melhor e fechei essa pool sem nenhuma taxa.\" (sem data no callout; a pagina foi editada pela ultima vez em 28/08/2026, dai a data de fechamento). Os ~$410 viraram USDT e foram depositados na AAVE — e o deposito de 406,27 USDT que aparece no print de 01/09. Resultado do ciclo: $0. NAO HA POOL ATIVA desde entao.' }
  ],

  // ── Agregados DERIVADOS — NAO editar a mao ────────────────────────────────
  // Os valores abaixo sao recalculados no fim deste arquivo a partir das partes
  // (stables[] e defi.*.borrow). Ficam escritos so como fallback/documentacao.
  // Antes eram numeros digitados ao lado das partes — duas fontes para a mesma
  // verdade, entao bastava esquecer um para o site mostrar dado divergente.
  debt:   { aave:763.05, kamino:764.14, total:1527.19 },
  stablesTotalUSD: 2506.68   // USDT 2201.82 + USDS 304.86 (11/09)
  // NÃO adicionar `lpPooled` aqui: o valor da pool vive em defi.uniswapV3.pooled
  // (+ uncollectedFees). Um segundo campo só cria drift — a pool migra de rede e o
  // duplicado congela numa posição já desmontada (foi o que aconteceu até 15/07/2026).
};

/* ═══════════════════════════════════════════════════════════════════════════
   AGREGADOS DERIVADOS — recalculados a cada carregamento.
   Objetivo: mexer numa quantidade (aqui em cima) e o resto acompanhar sozinho,
   sem depender de ninguem lembrar de atualizar o total logo abaixo.
     · stablesTotalUSD = soma das qty de stables[]  (stable = US$ 1)
     · debt.aave / debt.kamino = borrow.USDC.qty de cada protocolo
     · debt.total = aave + kamino
   Roda tanto no browser quanto nos scripts Node (que carregam este arquivo com
   new Function('window', src)). Se algo estiver faltando, mantem o valor escrito.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (D) {
  if (!D) return;
  var r2 = function (n) { return Math.round(n * 100) / 100; };

  if (Array.isArray(D.stables)) {
    D.stablesTotalUSD = r2(D.stables.reduce(function (s, x) { return s + (Number(x.qty) || 0); }, 0));
  }

  D.debt = D.debt || {};
  var borrowOf = function (proto) {
    var b = D.defi && D.defi[proto] && D.defi[proto].borrow;
    if (!b) return null;
    // Soma qualquer token de divida (hoje so USDC, mas ja foi GHO e USDG).
    var t = 0, found = false;
    for (var k in b) { if (b[k] && typeof b[k].qty === 'number') { t += b[k].qty; found = true; } }
    return found ? r2(t) : null;
  };
  var a = borrowOf('aave'), k = borrowOf('kamino');
  if (a !== null) D.debt.aave = a;
  if (k !== null) D.debt.kamino = k;
  D.debt.total = r2((D.debt.aave || 0) + (D.debt.kamino || 0));

  // ── Snapshot do lending — UMA formula para os graficos 'Colateral vs Divida' e
  // 'Acumulacao de Tokens' (portfolio_analytics) e para o snapshot diario
  // (scripts/fetch-networth.js grava o resultado em networth-history.json -> defi).
  // px = { ETH: preco, SOL: preco } (stables a US$ 1). HF pela formula definitiva:
  // SOMA(colateral x CF) / divida, CF WETH 83% · USDT 78% (MCP 09/09/2026).
  var CF = { WETH: 0.83, USDT: 0.78 };
  D.lendingSnapshot = function (px) {
    px = px || {};
    var A = (D.defi && D.defi.aave) || {}, K = (D.defi && D.defi.kamino) || {};
    var q = function (o, t) { return (o && o[t] && typeof o[t].qty === 'number') ? o[t].qty : 0; };
    var eth = Number(px.ETH) || 0, sol = Number(px.SOL) || 0, hasPx = eth > 0 && sol > 0;
    var aW = q(A.supply, 'WETH'), aU = q(A.supply, 'USDT'), kS = q(K.supply, 'SOL'), kU = q(K.supply, 'USDS');
    var aD = D.debt.aave || 0, kD = D.debt.kamino || 0;
    var aCol = aW * eth + aU, kCol = kS * sol + kU;
    var pa = (D.principals && D.principals.aave) || {}, pk = (D.principals && D.principals.kamino) || {};
    var T = D.tokenAccumulation || {};
    var ethLendV4 = pa.WETH ? Math.max(0, aW - pa.WETH) : 0;
    var solLend = pk.SOL ? Math.max(0, kS - pk.SOL) : 0;
    return {
      aaveCol: hasPx ? r2(aCol) : null, kamCol: hasPx ? r2(kCol) : null,
      aaveDebt: r2(aD), kamDebt: r2(kD),
      hf:   (hasPx && aD > 0) ? +((aW * eth * CF.WETH + aU * CF.USDT) / aD).toFixed(3) : null,
      kLtv: (hasPx && kCol > 0) ? +(kD / kCol * 100).toFixed(2) : null,
      accEth: +((T.poolsETH || 0) + (T.ethLendingV3 || 0) + ethLendV4).toFixed(6),
      accSol: +((T.poolsSOL || 0) + solLend).toFixed(6),
      ethLendV4: +ethLendV4.toFixed(6), solLend: +solLend.toFixed(6)
    };
  };

  // ── Curva mensal + o mes CORRENTE ao vivo — UMA implementacao so ───────────
  // Antes cada pagina fazia diferente: a landing SUBSTITUIA o ultimo mes fechado
  // pelo valor de hoje (apagando um mes inteiro da serie) e o dashboard ignorava
  // o valor ao vivo. Resultado: CAGR/TWR diferentes nas duas para o mesmo dado.
  // Agora as duas chamam isto. `liveGross` = patrimonio BRUTO de agora (holdings x
  // preco + stables + LP, antes da divida) — mesma definicao dos pontos fechados.
  // O aporte do mes corrente sai de `contributions`, entao registrar um aporte novo
  // ja aparece no ROI/TWR/TIR no mesmo dia, sem esperar o fechamento do mes.
  // APORTES: contributions é a fonte única do capital aportado (pedido do Lucas, 14/12/2026).
  // A série até 09/26 foi montada à mão e fica como está; de lá para frente invested é derivado,
  // então aporte registrado depois do fechamento do mês também entra em todos os gráficos.
  var APORTE_ANCORA = '09/26';
  var ymOf = function (l) { return '20' + l.slice(3) + '-' + l.slice(0, 2); };
  var somaAportes = function (depoisDe, ate) {
    return (D.contributions || []).reduce(function (s, c) {
      var m = c && c.date ? String(c.date).slice(0, 7) : '';
      return (m > depoisDe && m <= ate && typeof c.usd === 'number') ? s + c.usd : s;
    }, 0);
  };
  (function () {
    var wc = D.wealthCurve;
    var a = wc ? wc.labels.indexOf(APORTE_ANCORA) : -1;
    if (a < 0) return;
    for (var i = a + 1; i < wc.labels.length; i++) {
      // arredonda mês a mês, igual ao scripts/close-month.js
      wc.invested[i] = wc.invested[i - 1] + Math.round(somaAportes(ymOf(wc.labels[i - 1]), ymOf(wc.labels[i])));
    }
  })();
  // Aporte acumulado de hoje: último mês fechado + tudo que foi registrado depois dele.
  D.investedNow = function (refDate) {
    var wc = D.wealthCurve || {};
    var n = (wc.labels || []).length;
    if (!n) return 0;
    var now = refDate ? new Date(refDate) : new Date();
    var ym = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2);
    return wc.invested[n - 1] + Math.round(somaAportes(ymOf(wc.labels[n - 1]), ym));
  };

  D.curveWithLive = function (liveGross, refDate) {
    var wc = D.wealthCurve || {};
    var labels = (wc.labels || []).slice();
    var values = (wc.values || []).slice();
    var invested = (wc.invested || []).slice();
    if (!(liveGross > 0) || !labels.length) return { labels: labels, values: values, invested: invested };

    var now = refDate ? new Date(refDate) : new Date();
    var mm = ('0' + (now.getMonth() + 1)).slice(-2);
    var cur = mm + '/' + String(now.getFullYear()).slice(-2);

    if (labels[labels.length - 1] === cur) {
      values[values.length - 1] = liveGross;           // mes ainda aberto: so atualiza
    } else {
      labels.push(cur);
      values.push(liveGross);
      invested.push(D.investedNow(now));
    }
    return { labels: labels, values: values, invested: invested };
  };
})(typeof window !== 'undefined' ? window.BAROLO_DATA : null);
