/* Orquestrador dos robôs de dados (.github/workflows/dados-diarios.yml).
 * Por quê (03/12/2026): o cron do GitHub atrasou 7 a 22 h todos os dias (API de runs, 18/11–03/12) e
 * mudar o minuto não resolve (community #201738). Solução conhecida: um agendador EXTERNO chama a API
 * `workflow_dispatch` na hora certa. Uma chamada só dispara o orquestrador, que roda os 5 robôs em ordem.
 * Escrito ANTES do orquestrador (TDD). Cenários:
 *   1. existe, aceita disparo manual/externo (workflow_dispatch);
 *   2. chama os 6 robôs nesta ordem: onchain → networth → briefing → benchmark → mesa → cardano;
 *   3. um robô que falha não para os seguintes (!cancelled());
 *   4. os segredos chegam a quem usa (RB_TOKEN no onchain, ANTHROPIC_API_KEY no briefing) — secrets: inherit;
 *   5. cada robô aceita ser chamado (workflow_call) e NÃO tem mais cron próprio (evita rodada duplicada atrasada);
 *   6. reserva: o orquestrador tem cron fora do minuto 0 e pula se o dia já foi atualizado — só quando agendado;
 *   7. o site republica ao fim do orquestrador (pages.yml → workflow_run). */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const W = path.join(__dirname, '..', '.github', 'workflows');
const read = f => fs.readFileSync(path.join(W, f), 'utf8');
const ROBOS = ['onchain', 'networth', 'briefing', 'benchmark', 'mesa', 'cardano'];
const ORQ = 'dados-diarios.yml';

// blocos de job do orquestrador: { nome: texto }
function jobs(y) {
  const body = y.split(/^jobs:\s*$/m)[1] || '';
  const out = {}; let cur = null;
  for (const line of body.split('\n')) {
    const m = /^  ([a-z][\w-]*):\s*$/.exec(line);
    if (m) { cur = m[1]; out[cur] = ''; } else if (cur) out[cur] += line + '\n';
  }
  return out;
}

test('1. orquestrador existe e aceita disparo externo', () => {
  assert.ok(fs.existsSync(path.join(W, ORQ)), ORQ + ' não existe');
  assert.match(read(ORQ), /^\s*workflow_dispatch:/m);
});

test('2. chama os 6 robôs em ordem', () => {
  const J = jobs(read(ORQ));
  let prev = null;
  for (const r of ROBOS) {
    const j = J[r];
    assert.ok(j, 'falta o job ' + r);
    assert.match(j, new RegExp('uses:\\s*\\./\\.github/workflows/' + r + '\\.yml'));
    if (prev) assert.match(j, new RegExp('needs:\\s*\\[?[^\\n]*\\b' + prev + '\\b'), r + ' precisa esperar ' + prev);
    prev = r;
  }
});

test('3. falha de um robô não para os seguintes', () => {
  const J = jobs(read(ORQ));
  for (const r of ROBOS.slice(1)) assert.match(J[r], /!cancelled\(\)/, r + ' sem !cancelled()');
});

test('4. segredos chegam ao onchain e ao briefing', () => {
  const J = jobs(read(ORQ));
  assert.match(J.onchain, /secrets:\s*inherit/);
  assert.match(J.briefing, /secrets:\s*inherit/);
});

test('5. robôs aceitam workflow_call e não têm cron próprio', () => {
  for (const r of ROBOS) {
    const y = read(r + '.yml');
    assert.match(y, /^\s*workflow_call:/m, r + ' sem workflow_call');
    assert.match(y, /^\s*workflow_dispatch:/m, r + ' perdeu o disparo manual');
    assert.doesNotMatch(y, /^\s*-\s*cron:/m, r + ' ainda tem cron próprio');
  }
});

test('6. reserva agendada, fora do minuto 0, com guarda só no agendado', () => {
  const y = read(ORQ);
  const crons = [...y.matchAll(/cron:\s*'(\d+) /g)].map(m => +m[1]);
  assert.ok(crons.length >= 1, 'sem cron de reserva');
  assert.ok(crons.every(m => m !== 0));
  assert.match(y, /github\.event_name == 'schedule'/);
});

test('7. o site republica ao fim do orquestrador', () => {
  const name = /^name:\s*(.+)$/m.exec(read(ORQ))[1].trim().replace(/^"|"$/g, '');
  assert.ok(read('pages.yml').includes('"' + name + '"'), 'pages.yml não escuta "' + name + '"');
});
