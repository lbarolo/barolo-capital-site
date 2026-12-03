/* LIMITES — decisões do Lucas travadas em teste.
 * Se um destes falhar, alguém (eu, o Claude, inclusive) mudou uma regra que é dele. A regra é:
 * NÃO "consertar" o teste para passar. Ou se desfaz a mudança, ou o Lucas aprova por escrito e
 * aí o número muda AQUI e no caderno (agentes/README.md → "Limites do Claude"), no mesmo commit.
 *   1. Aviso de queda forte: 8% em 24h (03/12/2026).
 *   2. Piso do looping: HF 3 na AAVE e 2σ na Kamino sem leitura de liquidez; nunca abaixo de HF 2 (26/11/2026).
 *   3. Notas de corte das sugestões: 75 / 55 / 35 (25/11/2026).
 *   4. Nenhum arquivo servido com "quant" no nome — bloqueador de anúncio derruba (26/11/2026).
 *   5. Nenhum endereço de carteira em URL na Mesa (política de privacidade, regra inegociável).
 *   6. mesa.yml: dá para rodar na mão, não marca no minuto 0 e só pula regravação quando é agendado. */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { loadMesa, ROOT } = require('./helpers/mesa');

test('1. aviso de queda forte em 8%', () => {
  assert.strictEqual(loadMesa().CRASH_PCT, 0.08);
});

test('2. piso do looping: HF 3 / 2σ sem leitura, nunca abaixo de HF 2', () => {
  const ctx = loadMesa();
  ctx.S.q = {};
  const f = ctx.loopFloor();
  assert.strictEqual(f.hf, 3);
  assert.strictEqual(f.sigma, 2);
  ctx.S.q = { liquidity: { floor: { hf: 1.5, sigma: 1 }, hfMin: 2 } };
  assert.strictEqual(ctx.loopFloor().hf, 2, 'piso absoluto de HF 2');
});

test('3. notas de corte 75 / 55 / 35', () => {
  const v = loadMesa().VERD.map(x => x[0]);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(v.filter(x => x > 0))), [0.75, 0.55, 0.35]);
});

test('4. nada servido com "quant" no nome', () => {
  const { FILES } = require(path.join(ROOT, 'scripts/build-pages.js'));
  assert.deepStrictEqual(FILES.filter(f => /quant/i.test(f)), []);
});

test('5. nenhum endereço de carteira em URL da Mesa', () => {
  const html = fs.readFileSync(path.join(ROOT, 'mesa.html'), 'utf8');
  const urls = html.match(/https?:\/\/[^\s'"<>)]+/g) || [];
  const bad = urls.filter(u => /0x[0-9a-fA-F]{40}|[1-9A-HJ-NP-Za-km-z]{32,44}/.test(u.replace(/^https?:\/\/[^/]+/, '')));
  assert.deepStrictEqual(bad, []);
});

test('6. mesa.yml: manual, fora do minuto 0, guarda só no agendado', () => {
  const y = fs.readFileSync(path.join(ROOT, '.github/workflows/mesa.yml'), 'utf8');
  assert.match(y, /workflow_dispatch:/);
  const crons = [...y.matchAll(/cron:\s*'(\d+) /g)].map(m => +m[1]);
  assert.ok(crons.length >= 1);
  assert.ok(crons.every(m => m !== 0), 'o GitHub recomenda evitar o início da hora');
  assert.match(y, /github\.event_name \}\}" = "schedule"/);
});
