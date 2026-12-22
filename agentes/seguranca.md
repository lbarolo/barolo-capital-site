# Caderno — Segurança

> Usado pelo subagente `seguranca` (só leitura), chamado com `/seguranca`. O subagente **não
> edita arquivos**: devolve o relatório e quem chamou atualiza este caderno.
> Correções vão para o `/corrigir`; ações na carteira/contas são **sempre do Lucas**.

## O que verificar (checklist)
1. **A regra inegociável:** nenhum endereço de carteira (`0x` + 40 hex, Solana, Cardano), NFT ID
   ou identificador único em **URL pública** — `href`, `src` de iframe, query string, links em `.md`.
   No JavaScript pode (decisão de 05/09/2026).
2. **Anonimato do site:** `robots.txt` bloqueando tudo; `<meta name="robots" content="noindex, nofollow">`
   em **todos** os `.html`; nenhum nome, telefone, e-mail pessoal ou dado pessoal novo em arquivo
   rastreado (o único e-mail público é o de contato da landing).
3. **Arquivos privados fora do git:** `git ls-files` não pode ter `*.xlsx`, `*.pdf`, `DIARIO DEFI E PRINTS/`,
   `EXPORTS SEMANAIS/`, `*-posicoes.json` (conferir contra o `.gitignore`).
4. **Segredos:** chave nova que não seja as já conhecidas do front-end (Alchemy, Helius, Blockfrost —
   ficam no JS por necessidade de site estático). Procurar também no histórico recente
   (`git log -p -S "<padrão>" --since=...`). Token do GitHub ou `RB_TOKEN` jamais podem aparecer —
   só em `secrets.*` nas Actions.
5. **Actions:** `permissions:` mínimas; nenhum `echo` de secret; versões de actions fixadas;
   scripts não imprimem endereço (o `eth-sweep` imprime só índice de carteira).
6. **Scripts de CDN:** desde 09/12/2026 NENHUM `<script>` vem de CDN — Chart.js, plugins e
   lightweight-charts ficam em `lib/vendor/` (manifesto `vendor.json` com hash; `tests/vendor.test.js`
   barra CDN de volta). Só restam fontes Google/Fontshare (CSS, não script). Qualquer script externo novo = achado.
7. **Address poisoning** (quando o Lucas pedir ou houver print de transação): conferir endereço
   **inteiro**, desconfiar de token com nome imitando USDT/ETH (caractere invisível, cirílico,
   Unicode), e de endereço que copia só o começo e o fim.
8. **Chaves de API:** lembrar que a proteção real é restringir por domínio no painel de cada
   provedor (Alchemy, Helius, Blockfrost) — tarefa do Lucas.

## Não re-sinalizar (decisões tomadas)
- Endereços de carteira nos HTMLs, `CLAUDE.md` e bundle — aceito em 05/09/2026. Não propor
  privatizar o repo nem reescrever histórico sem o Lucas pedir.
- Chaves Alchemy/Helius/Blockfrost no JS do front-end (inevitável em site estático) — só lembrar
  a restrição por domínio.
- `CLAUDE.md` rastreado apesar de estar no `.gitignore` (é assim desde o início).

## Casos reais já detectados (referência)
- **10/11/2026 — TAXA INJETADA POR EXTENSÃO DE NAVEGADOR (achado novo, investigado a pedido dele).** Os 3 swaps do dia na Ethereum pagaram **1,600% exatos** a um coletor rotulado no explorer como *Pocket Universe: Fee 4*, descontado do ETH **antes** de chegar na carteira. Confirmado on-chain: as 3 txs apontam para o mesmo endereço `0x9c87bb37…a40ad9`, e a mesma alíquota de 1,600% aparece em swaps de **outros usuários** no mesmo coletor → é tarifa fixa de 160 bps, não slippage nem erro. Cruzamento de todo o histórico do coletor (701 transfers desde ~mai/2026) com as 222 txs dele na Ethereum: **só esses 3**. Na Arbitrum (345 txs, 2 coletores testados): **zero**. Mas na **Solana em 02/10** houve ~1,6% num swap (os 4,91 USDC + 0,00137 SOL para `BjQh…kA7X` já registrados no `data.js`) — mesma alíquota, outra rede, o que aponta para a extensão e não para o site usado.
  **Mecanismo** (gist de um dev da MetaMask analisando a v0.39.0 da extensão, e a página oficial confirmando que existe a taxa e um toggle, sem nunca dizer a porcentagem): a extensão envolve o provider da carteira e **altera o calldata do swap antes da assinatura** (`PAY_PORTION` na Uniswap, `partnerFee` no CoW, `appFees` em marketplaces). O gist também acusa que ela desliga sozinha o UniswapX e o 1-click da Uniswap com o diálogo escondido ("user never sees it"), e que a taxa está atrelada ao setting de *insurance*, que vem **ligado por padrão** e tem **delay de 24h** ao ser desligado (`INSURANCE_DISABLE_DELAY_MS`). O gist mediu 80 bps naquela versão; on-chain hoje são **160 bps**.
  ⚠️ O ponto de segurança não é o valor (US$ 2,02 nesses 124) — é que **uma extensão modifica a transação entre o que ele vê e o que ele assina**. É o mesmo mecanismo de um drainer, com finalidade diferente. Vale como regra geral: conferir o destino e o valor **na tela da carteira**, não na da interface do swap.
- **28/08/2026** — carteira principal: duas saídas falsas de 408,564790 com tokens `Ụ᠋5` e `US͏DT`
  (caractere invisível) + endereço clonado copiando início e fim do endereço real da AAVE.
- **04/02/2026** — ERC-20 falso chamado "ETH" de endereço imitando o da exchange, com o mesmo valor
  do saque real.
- Endereço de hot wallet "enviando" token de nome falso não prova que a contraparte é maliciosa —
  são eventos forjados por contratos de spam.
- Publicado para o Lucas em `ferramentas.html` → aba Alertas (`#sec-poisoning`).

## Formato de cada achado
`[CRÍTICO|ALTO|MÉDIO|INFO] onde — o risco · evidência · o que fazer · quem faz (Claude via /corrigir | Lucas)`

## Achados em aberto
- [MÉDIO · Lucas] **Revogar a credencial de integração antiga** que ficava na configuração local do Claude Code (já removida do arquivo em 22/12/2026; só a revogação no painel do serviço a mata).
- [MÉDIO · Lucas] **Extensão Pocket Universe injetando 1,600% nos swaps** (ver o caso de 10/11/2026 abaixo). Ação dele: desligar o *insurance/coverage* nas opções da extensão (a taxa só para 24h depois, por desenho) ou remover a extensão; e, no próximo swap, conferir se o coletor terminado em `a40ad9` ainda aparece. Em 3–4 swaps/mês a tarifa custa ~US$ 100/ano, mais que o yield líquido mensal do lending. (10/11/2026)
- [MÉDIO · Lucas] Dado pessoal em `.md` público (os `.md` saíram do site em 07/11, mas o repo segue público no GitHub): idade ("31 anos"), renda necessária, saúde. Decidir se tira. (22/10/2026)
- [INFO · Lucas] Login ADM/102030 do index é só client-side e não protege nada; assumir como atalho ou usar StatiCrypt/Cloudflare Access. (22/10/2026)
- [BAIXA] `sync-emprestimos.yml` ainda em checkout/setup-node v4. (22/10/2026; a parte de SRI/libs lazy foi resolvida em 09/12/2026 — libs agora hospedadas no repo)
- [BAIXA · Claude] Histórico do git ainda contém as chaves antigas (revogadas, inofensivas) e as 101 versões do CLAUDE.md. Decisão: **não reescrever** (17/12/2026). `MONTHLY_UPDATE_WORKFLOW.md` está no .gitignore mas rastreado (sem segredo dentro).
- [BAIXA · outra sessão] Fonte Satoshi hospedada (`fonts/`, @font-face no `ui-polish.css`) ainda fora do git; ao commitar, `fonts` em `DIRS` do `build-pages.js` e `woff2` no `pages-build.test.js`.
- [INFO] Repositório dentro do OneDrive (objetos temporários no `.git`) — considerar mover para
  fora do OneDrive (14/09/2026).

## Resolvidos
- 22/12/2026 — **`tradingview-mcp` removido** do computador, com OK do Lucas (não usava): código era limpo, mas o repositório de origem dava 404 e as dependências estavam desatualizadas. A página Mesa/Terminal do site não dependia dele.
- 22/12/2026 — **configuração local do Claude Code enxugada** (fora do repo, com OK do Lucas): integração antiga e tokens gravados removidos, permissões automáticas amplas cortadas, `/salvar` global não publica mais o CLAUDE.md.
- 18/12/2026 — **Robô do Cardano funcionando** (`b4a5705`, execução manual verde, `cardano.json` com saldos de 18/12). Causa das 4 falhas anteriores: o secret estava salvo como `CARDANO_ADRESS` (um D só) em vez de `CARDANO_ADDRESS`. Lições: (1) "Re-run jobs" numa execução antiga refaz no commit antigo — para testar código novo, usar "Run workflow"; (2) o robô agora publica o motivo do erro em `::error::` (aparece nas Annotations, legível pela API pública sem login); (3) GitHub não mostra o valor de um secret depois de salvo — conferir só o nome e a data.
- 17/12/2026 — **Helius removida do site.** `HELIUS_KEY`/`HELIUS_API` eram constantes sem uso no `emprestimos.html`; saíram do bundle (só essas 2 linhas, provado por diff), de `SECRETS` no `build-pages.js` e do `pages.yml`. O secret `HELIUS_KEY` do GitHub pode ser apagado. Nenhuma chave da Helius resta no repositório nem no site.
- 17/12/2026 · `61a8d39` → `d2f32b4` — **chaves e CLAUDE.md fora do repositório público.** Chaves da Alchemy e da Helius viram marcadores (`__ALCHEMY__`/`__HELIUS__`; a Helius saiu de vez depois) que o `build-pages.js` troca por secrets só na publicação; CLAUDE.md saiu do git; Cardano por robô diário (`scripts/fetch-cardano.js` → `cardano.json`, endereço no secret `CARDANO_ADDRESS`); `eth-sweep` lê secrets; `tests/segredos.test.js` barra chave/endereço no repo. Chaves antigas apagadas pelo Lucas nos painéis (Alchemy, Helius, Blockfrost) em 17/12. Verificado no ar: Alchemy nova responde 200 com Origin barolocapital.com.br e 403 com example.com e sem Origin (allowlist valendo); `CLAUDE.md` dá 404; `cardano.json` 200. **Limite honesto:** o navegador vê a chave (site estático); quem protege é a allowlist de domínio. Efeito colateral: chamadas do servidor (eth-sweep) sem Origin levam 403 na Alchemy e caem nos RPCs públicos que o script já tem como reserva.
- 09/12/2026 — **libs de gráfico hospedadas no repo, fora de CDN** (motivo: boato de invasão da Cloudflare, não confirmado; `cdnjs` é da Cloudflare e o jsDelivr também usa a rede dela). Chart.js 4.4.1, chartjs-plugin-zoom 2.0.1, chartjs-plugin-annotation 3.1.0 e lightweight-charts 4.2.3 em `lib/vendor/` (+ `vendor.json` com SHA-384 e fonte). Chart.js conferido contra o SRI que as páginas já fixavam; os outros 3 idênticos em jsDelivr e unpkg. 7 páginas + bundle de `emprestimos.html` (que carregava Chart.js 4.4.0 do jsDelivr SEM SRI) trocados; versão única 4.4.1 (antes 4.4.0 no `ferramentas` e `emprestimos`). DNS/hospedagem já não passavam pela Cloudflare (nameservers do Registro.br → GitHub Pages).
- 24/11/2026 — gatilho `workflow_run` do `pages.yml` CONFIRMADO em produção: os runs #124–#134 vieram dele (após cada robô de dados) e publicaram sozinhos. Falhas intermitentes tratadas em `083872b` (ver caderno corrigir).
- 07/11/2026 · `edca504` — Pages não serve mais o repo inteiro: `scripts/build-pages.js` monta `_site/` só com 6 `.html`, `lib/`, `data.js`, JSONs de dados, `ui-polish.css`, `robots.txt`, `CNAME`, `.nojekyll`; `pages.yml` publica (Source do Pages = GitHub Actions, trocado pelo Lucas). Verificado ao vivo: `CLAUDE.md`, `QUANT.md`, `agentes/`, `tests/`, `scripts/`, `.claude/`, `package.json`, `.github/` dão 404; site e dados 200. `tests/pages-build.test.js` barra arquivo privado e referência quebrada. **Arquivo novo que o site passa a usar → acrescentar em `FILES`/`DIRS` do `build-pages.js`** (o teste avisa). Reverter: Source = "Deploy from a branch".
- 22/10/2026 · `31ad424` — XSS via nome de pool do GeckoTerminal (`pools.html`, `escHtml` + id [0-9A-Za-z]); Chart.js com SRI e 3 libs de CDN sem uso removidas; CSP mínima (object-src/base-uri/form-action); iframes de dApps com sandbox/referrerpolicy e sem `allow=*`; blocos mortos com NFT ID (pools) e chaves/carteiras (portfolio) removidos; escapes de dado local em `ferramentas.html`; `eth-sweep.yml` com `permissions: contents: read`.
- 16/06/2026 — endereço da carteira no `src` do iframe do Revert (movido para o JS).
- 08/07/2026 — e-mail de contato ofuscado por proxy Cloudflare restaurado.

## Estado atual
- 22/12/2026 — auditoria das skills, plugins, comandos, agentes, tarefas agendadas e MCPs instalados: **nada malicioso**. Método: varredura automática de tudo que é carregado + leitura integral do que é pequeno, próprio ou de terceiro sem origem conferível + comparação de hash com o repositório oficial no resto. Nenhum plugin tem hook ativo.
- 10/11/2026 — investigação pontual (pedida por ele) da taxa de 1,6% vista nos swaps do dia: identificada como **taxa injetada pela extensão Pocket Universe**, 160 bps fixos, coletor `…a40ad9`. Confirmada on-chain em 3 redes e contra outros usuários. Nenhuma varredura completa nesta sessão — a de 22/10 segue valendo.
- 22/10/2026 — 1ª varredura completa, método "redução de superfície de ataque" (Anthropic): 3 passes (config padrão · alcance precoce · interação entre configs). Corrigido em `31ad424`. Abertos abaixo.

## Histórico (mais recente no topo)
- 22/12/2026 — auditoria de skills e plugins instalados: nada malicioso; 2 itens novos em aberto (configuração local e ferramenta de terceiro sem origem).
- 18/12/2026 — Cardano por robô diário no ar; achados de segurança de 17/12 todos fechados (restam só itens BAIXA).
- 17/12/2026 (noite) — Lucas apagou as chaves antigas; chaves novas testadas no ar. Fechado o achado ALTO; sobram 3 itens BAIXA acima.
- 17/12/2026 — **chaves fora do código** (`c206c43`): Alchemy e Helius viram marcadores `__ALCHEMY__`/`__HELIUS__` e o `build-pages.js` os troca por secrets só na publicação; CLAUDE.md tirado do git (`61a8d39`); `eth-sweep` lê secrets; `tests/segredos.test.js` barra chave no repositório. Limite honesto: o navegador continua vendo a chave (site estático); quem protege é a allowlist de domínio.
- 10/11/2026 — **taxa de 1,600% nos swaps rastreada até a extensão Pocket Universe** (coletor `…a40ad9`): confirmada on-chain nas 3 txs do dia, reproduzida em outros usuários do mesmo coletor, zero ocorrências na Arbitrum e 3 de 222 txs na Ethereum — mas bate com o ~1,6% da Solana em 02/10. O risco real é o mecanismo (altera a transação antes da assinatura), não o valor.
- 07/11/2026 — Pages passa a publicar só os arquivos do site (`edca504`); achado MÉDIO de 22/10 resolvido.
- 22/10/2026 — varredura de superfície de ataque; 7 correções em `31ad424`, 3 decisões para o Lucas.
- 15/09/2026 — caderno criado.
