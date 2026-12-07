/* Motor de sugestões da Mesa DeFi (mesa.html → buildActions / grade / loopFloor).
 * Roda o <script> principal da página num vm com DOM falso, SEM rede (posições do data.js, preços do
 * último ponto do networth-history.json). Trava as regras que são do Lucas:
 *   - notas de corte (Excelente ≥ 75 · Bom ≥ 55 · Neutro ≥ 35) e veto → "Evitar";
 *   - ativo com > 60% do risco nunca passa de "Bom" (QUANT §4 regra 1);
 *   - euforia veta compra e looping;
 *   - LOOPING NA QUEDA É ESTRATÉGIA DELE (25/11/2026): em acumulação o looping nunca é vetado por regime;
 *   - piso do looping pela liquidez americana (26/11/2026), nunca abaixo de HF 2.
 * Não confere números do dia (mudam com o mercado) — só regras e forma. */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { loadMesa } = require('./helpers/mesa');
const flat = cards => cards.reduce((a, c) => a.concat(c.rows.map(r => Object.assign({ front: c.id }, r))), []);
const clone = o => JSON.parse(JSON.stringify(o));

test('grade: notas de corte e veto', () => {
  const ctx = loadMesa(), C = ctx.C;
  const g = (ok, tot) => ctx.grade([C(true, ok, 'a'), C(false, tot - ok, 'b')]);
  assert.strictEqual(g(75, 100).label, 'Excelente momento');
  assert.strictEqual(g(74, 100).label, 'Bom momento');
  assert.strictEqual(g(55, 100).label, 'Bom momento');
  assert.strictEqual(g(54, 100).label, 'Neutro · aguardar');
  assert.strictEqual(g(35, 100).label, 'Neutro · aguardar');
  assert.strictEqual(g(34, 100).label, 'Evitar agora');
  const v = ctx.grade([C(true, 1, 'a')], 'motivo');
  assert.strictEqual(v.score, 1);
  assert.strictEqual(v.label, 'Evitar agora');
  assert.strictEqual(v.veto, 'motivo');
});

test('buildActions: 4 frentes, notas em [0,1] e rótulo coerente com a nota', () => {
  const ctx = loadMesa();
  const cards = ctx.buildActions(ctx.S.L);
  assert.deepStrictEqual(clone(cards.map(c => c.id)), ['buy', 'sell', 'pool', 'lend']);
  const labels = ctx.VERD.map(v => v[1]);
  for (const r of flat(cards)) {
    assert.ok(r.g.score >= 0 && r.g.score <= 1, r.name + ' nota fora de [0,1]');
    assert.ok(labels.includes(r.g.label), r.name + ' rótulo desconhecido: ' + r.g.label);
    if (r.g.veto) { assert.strictEqual(r.g.label, 'Evitar agora', r.name + ' vetado sem "Evitar"'); continue; }
    if (r.g.cap) continue;
    const exp = ctx.VERD.filter(v => r.g.score >= v[0])[0][1];
    assert.strictEqual(r.g.label, exp, r.name + ' rótulo não bate com a nota ' + r.g.score);
  }
  // mesma entrada → mesma saída
  const again = flat(ctx.buildActions(ctx.S.L)).map(r => r.name + r.g.label + r.g.score);
  assert.deepStrictEqual(again, flat(cards).map(r => r.name + r.g.label + r.g.score));
});

test('concentração > 60% do risco limita compra e looping a "Bom"', () => {
  const ctx = loadMesa();
  ctx.S.q = clone(ctx.S.q || {});
  ctx.S.q.riskContrib = Object.assign({}, ctx.S.q.riskContrib, { ETH: { rc: 0.9 }, BTC: { rc: 0.9 }, SOL: { rc: 0.9 } });
  const rows = flat(ctx.buildActions(ctx.S.L));
  for (const r of rows.filter(x => /^Comprar (BTC|ETH|SOL)$|^Looping/.test(x.name)))
    assert.notStrictEqual(r.g.label, 'Excelente momento', r.name + ' passou de "Bom" com 90% do risco');
});

test('euforia veta compra e looping', () => {
  const ctx = loadMesa(), real = ctx.regime;
  ctx.regime = () => Object.assign(real(), { key: 'euf', name: 'Euforia' });
  const rows = flat(ctx.buildActions(ctx.S.L));
  for (const r of rows.filter(x => /^Comprar |^Looping/.test(x.name))) {
    assert.strictEqual(r.g.label, 'Evitar agora', r.name + ' não foi vetado na euforia');
    assert.ok(r.g.veto, r.name + ' sem motivo de veto');
  }
});

test('looping na queda é liberado: acumulação nunca veta o looping por regime', () => {
  const ctx = loadMesa(), real = ctx.regime;
  for (const key of ['fundo', 'cor']) {
    ctx.regime = () => Object.assign(real(), { key, name: key });
    const loops = flat(ctx.buildActions(ctx.S.L)).filter(x => /^Looping/.test(x.name));
    assert.strictEqual(loops.length, 2, 'esperava os dois cards de looping (AAVE e Kamino)');
    for (const r of loops) {
      // o único veto permitido fora da euforia é falta de espaço até o piso
      if (r.g.veto) assert.match(r.g.veto, /^Sem espaço até o piso/, r.name + ' vetado em ' + key + ': ' + r.g.veto);
    }
  }
});

test('piso do looping segue a liquidez americana, nunca abaixo de HF 2', () => {
  const ctx = loadMesa();
  ctx.S.q = clone(ctx.S.q || {});
  delete ctx.S.q.liquidity;
  let F = ctx.loopFloor(); assert.strictEqual(F.hf, 3); assert.strictEqual(F.sigma, 2);
  ctx.S.q.liquidity = { band: 'expansao', floor: { hf: 2.5, sigma: 1.5 }, hfMin: 2 };
  F = ctx.loopFloor(); assert.strictEqual(F.hf, 2.5); assert.strictEqual(F.sigma, 1.5);
  ctx.S.q.liquidity = { band: 'aperto', floor: { hf: 4, sigma: 2.5 }, hfMin: 2 };
  F = ctx.loopFloor(); assert.strictEqual(F.hf, 4); assert.strictEqual(F.sigma, 2.5);
  ctx.S.q.liquidity = { band: 'expansao', floor: { hf: 1.5, sigma: 1 } };
  assert.strictEqual(ctx.loopFloor().hf, 2, 'piso absoluto HF 2 violado');
  // piso mais apertado nunca dá MAIS espaço de borrow na AAVE
  ctx.S.q.liquidity = { floor: { hf: 2.5, sigma: 1.5 }, hfMin: 2 }; const loose = ctx.loopCapacity(ctx.S.L).aave.room;
  ctx.S.q.liquidity = { floor: { hf: 4, sigma: 2.5 }, hfMin: 2 }; const tight = ctx.loopCapacity(ctx.S.L).aave.room;
  assert.ok(tight <= loose, 'aperto deu mais espaço que expansão');
});

test('lastDca: conta todo aporte de fora (DCA ou "APORTE"), nunca o recebido de trabalho', () => {
  const ctx = loadMesa();
  ctx.D.contributions = [
    { date: '2026-11-27', usd: 36.1, note: 'aporte DCA SEMANAL - cobre duas sextas' },
    { date: '2026-12-04', usd: 17.47, note: 'APORTE SEMANAL DA SEXTA - R$ 100,00' },
    { date: '2026-12-05', usd: 118.01, note: 'APORTE EM FIAT - R$ 700,00' },
    { date: '2026-12-06', usd: 46.1, note: 'recebido — pagamento externo em USDC (nao DCA)' }
  ];
  assert.strictEqual(ctx.lastDca().date, '2026-12-05');
  ctx.D.contributions = [{ date: '2026-12-06', usd: 46.1, note: 'recebido — pagamento de trabalho (nao DCA)' }];
  assert.strictEqual(ctx.lastDca(), null);
});
