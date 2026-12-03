# Agentes da Barolo Capital

Cada papel tem **dois arquivos**:

- o **agente** (`.claude/commands/*.md` ou `.claude/agents/*.md`), que diz *como* trabalhar;
- o **caderno**, aqui em `agentes/`, que guarda *o que ele precisa saber* e *onde parou*.

O caderno existe para a conversa **não perder o contexto**. Todo agente lê o próprio caderno
antes de começar e, no fim, atualiza "Estado atual" e "Histórico". Uma sessão nova começa daqui,
sem precisar reler o CLAUDE.md inteiro, que tem mais de 3 mil linhas e é um log histórico.

| Papel | Como chamar | Tipo | Caderno | Edita arquivos do site? |
|---|---|---|---|---|
| Prints (review semanal / aporte) | `/prints` + os prints | comando | [prints.md](prints.md) | **sim** — `data.js` |
| Contas | `/contas <pergunta>` | comando | [contas.md](contas.md) | não (só o caderno) |
| Corrigir o site | `/corrigir <o quê>` | comando | [corrigir.md](corrigir.md) | **sim** |
| Caçar bugs | `/bugs` | subagente **só leitura** | [bugs.md](bugs.md) | não |
| Segurança | `/seguranca` | subagente **só leitura** | [seguranca.md](seguranca.md) | não |
| Quant macro | `/quant <pergunta>` | comando | [quant.md](quant.md) + `../QUANT.md` | não (só caderno/QUANT.md) |
| Mesa diária | tarefa agendada ~08:10 ou `/mesa` | comando | [mesa.md](mesa.md) | **só** `mesa.html`, scripts da Mesa, `mesa-dados.json`/`yields.json` |

## Como os papéis se passam trabalho

```
/bugs ──────► bugs.md "Achados em aberto" ──────► /corrigir ──► move para "Resolvidos"
/seguranca ─► seguranca.md "Achados em aberto" ─► /corrigir ──► move para "Resolvidos"
/prints ────► data.js  (se notar algo estranho, anota em bugs.md)
/contas ────► só lê data.js + lib/  (nunca altera posição)
```

## Regras comuns a todos

1. **Só um escritor por vez** (`/prints` ou `/corrigir`). Bugs, segurança e contas só leem e
   podem rodar junto com qualquer um.
2. **Antes de commitar, `git status`**. Commitar só os arquivos que o próprio papel mexeu —
   outra sessão pode ter trabalho em andamento na mesma pasta.
3. **Push direto na main**, depois de `npm test` verde. Sempre `git pull --rebase --autostash`
   antes (as Actions commitam todo dia de manhã).
4. **Caderno:** "Estado atual" é sobrescrito a cada execução; "Histórico" ganha **1 linha no
   topo** (manter ~15 linhas; apagar as mais antigas — o detalhe fica no git e no CLAUDE.md).
5. **Os cadernos estão num repositório público.** Não escrever neles endereço completo de
   carteira, NFT ID, chave de API nem dado pessoal. Para endereço/chave, citar
   `lib/barolo-chain.js → CONFIG`.
6. **Uma sessão por papel** fica mais organizada: crie uma pasta "Barolo" na barra lateral e
   abra cada sessão com o comando do papel.

## Limites do Claude (pedido do Lucas, 03/12/2026)
Valem para qualquer papel e para conversa solta. Os números que são decisão dele estão travados em
`tests/limites.test.js` — se um teste de lá falhar, **desfazer a mudança**, nunca "consertar" o teste.

1. **Regra, limite, piso, peso ou nota de corte do Lucas só muda com OK dele por escrito.** Hoje: aviso de queda
   8%; piso HF 3 / 2σ (nunca HF < 2); notas 75/55/35; looping na queda é estratégia dele. Proponho; não aplico.
2. **Afirmação sobre dado só depois de conferir** (comando, API, print, arquivo). O que não conferi, digo que não
   conferi. Número que aparece na tela e parece estranho (ex.: +8,8% no dólar em um dia) é checado em uma 2ª fonte
   antes de virar conselho.
3. **Teoria nova → pesquisar antes de construir** (fontes primárias primeiro: documentação oficial, autor do
   método). Se já existe solução conhecida, usar a conhecida — não inventar a roda.
4. **Comportamento novo começa pelo teste** (TDD: lista de cenários → teste vermelho → código → verde). Testar
   o próprio teste: mudar o código de propósito e ver o teste falhar.
5. **Errei? Digo que errei**, na mesma conversa, com o número certo — antes de seguir para outra coisa.
6. **Conversa longa: antes de agir, reler o caderno do papel e o estado atual**, e conferir se o que vou dizer
   contradiz algo que já disse. Na dúvida, rodar a auditoria (`git log`, API, testes) em vez de confiar na memória.
7. **Escopo:** um assunto por commit; só meus arquivos (`git status` antes); `npm test` verde antes do push;
   nunca mexer em `data.js` fora do `/prints`, nem em arquivo de outra sessão.
8. **Privacidade e dinheiro:** nunca endereço/identificador em URL; nunca senha, chave ou token no repositório
   (público); nada que mova dinheiro — no máximo preparar e ele assina.
