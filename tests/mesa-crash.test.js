/* Aviso de queda forte da Mesa DeFi (mesa.html → crashDrops / renderCrash / simMode).
 * Escrito ANTES do código do switch (TDD, "Canon TDD" do Kent Beck: lista de cenários → um teste por vez →
 * passar → refatorar). Lista de cenários:
 *   1. nenhum ativo caiu 8% → lista vazia e aviso escondido;
 *   2. queda de exatamente 8% conta; 7,99% não conta;
 *   3. pior queda primeiro, HYPE incluído (vem de S.hype, não de S.px);
 *   4. variação ausente (null) é ignorada, não vira zero;
 *   5. looping por protocolo: AAVE "pode" com HF acima do piso, Kamino "ainda não" abaixo do piso em σ;
 *   6. SWITCH DE TESTE: ?simular=queda mostra o aviso com um cenário fixo e o rótulo "Simulação";
 *   7. sem o switch (ou com valor desconhecido) a página usa o mercado de verdade;
 *   8. o switch só mexe no aviso: preços, posição e sugestões continuam os reais;
 *   9. também vale como #simular=queda (o servidor local não aceita ?query — só o GitHub Pages).
 * Os limites que são decisão do Lucas (8%, pisos) estão travados em tests/limites.test.js. */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { loadMesa } = require('./helpers/mesa');

function setMarket(ctx, ch) {            // ch = { BTC, ETH, SOL, HYPE } em fração (−0.1 = −10%)
  const ids = { BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana' };
  ctx.S.px = {};
  for (const k of Object.keys(ids)) if (ch[k] !== undefined) ctx.S.px[ids[k]] = { usd: 100, usd_24h_change: ch[k] == null ? null : ch[k] * 100 };
  ctx.S.hype = ch.HYPE === undefined ? null : { usd: 50, chg: ch.HYPE };
}
// Posição sintética: piso padrão (HF 3 / 2σ) e vol fixa do SOL (0,62) — S.q vazio.
function fakeL(o) {
  return Object.assign({ P: { BTC: 50000, ETH: 2000, SOL: 100 }, hf: 8, aDebt: 500, aW: 2, liqEth: 150,
    kDebt: 400, liqSol: 90 }, o || {});
}
const names = ctx => JSON.parse(JSON.stringify(ctx.crashDrops().map(x => x[0])));   // arrays do vm são de outro "realm"

test('1. sem queda de 8% → nada e aviso escondido', () => {
  const ctx = loadMesa(); ctx.S.q = {};
  setMarket(ctx, { BTC: -0.02, ETH: -0.05, SOL: 0.01, HYPE: -0.03 });
  assert.deepStrictEqual(names(ctx), []);
  ctx.renderCrash(fakeL());
  const el = ctx.document.getElementById('crash');
  assert.strictEqual(el.hidden, true);
  assert.strictEqual(el.innerHTML, '');
});

test('2. limite: −8% conta, −7,99% não', () => {
  const ctx = loadMesa();
  setMarket(ctx, { BTC: -0.08, ETH: -0.0799 });
  assert.deepStrictEqual(names(ctx), ['BTC']);
});

test('3. pior queda primeiro, com HYPE', () => {
  const ctx = loadMesa();
  setMarket(ctx, { BTC: -0.15, ETH: -0.108, SOL: -0.131, HYPE: -0.146 });
  assert.deepStrictEqual(names(ctx), ['BTC', 'HYPE', 'SOL', 'ETH']);
});

test('4. variação ausente é ignorada', () => {
  const ctx = loadMesa();
  setMarket(ctx, { BTC: null, ETH: -0.12 });
  assert.deepStrictEqual(names(ctx), ['ETH']);
});

test('5. looping por protocolo, pelo piso', () => {
  const ctx = loadMesa(); ctx.S.q = {};
  setMarket(ctx, { BTC: -0.15 });
  // SOL a 100, liquida em 90 → ln(100/90)/0,62 ≈ 0,17σ, abaixo de 2σ
  ctx.renderCrash(fakeL({ hf: 8, liqSol: 90 }));
  let html = ctx.document.getElementById('crash').innerHTML;
  assert.match(html, /AAVE \(ETH\): pode/);
  assert.match(html, /Kamino \(SOL\): ainda não/);
  // SOL liquida em 10 → ln(10)/0,62 ≈ 3,7σ; HF 2,5 < 3
  ctx.renderCrash(fakeL({ hf: 2.5, liqSol: 10 }));
  html = ctx.document.getElementById('crash').innerHTML;
  assert.match(html, /AAVE \(ETH\): ainda não/);
  assert.match(html, /Kamino \(SOL\): pode/);
});

test('6. switch de teste: ?simular=queda força o aviso, rotulado como simulação', () => {
  const ctx = loadMesa({ search: '?simular=queda' });
  assert.strictEqual(ctx.simMode(), 'queda');
  setMarket(ctx, { BTC: 0.01, ETH: 0.02, SOL: 0.0, HYPE: 0.01 });   // mercado calmo de verdade
  const d = ctx.crashDrops();
  assert.ok(d.length >= 3, 'a simulação precisa de quedas');
  assert.ok(d.every(x => x[1] <= -ctx.CRASH_PCT), 'toda queda simulada passa do limite');
  ctx.renderCrash(fakeL());
  const el = ctx.document.getElementById('crash');
  assert.strictEqual(el.hidden, false);
  assert.match(el.innerHTML, /Simulação/);
  assert.match(el.innerHTML, /href="mesa\.html"/, 'tem como sair da simulação');
});

test('7. sem switch, ou valor desconhecido, usa o mercado real', () => {
  for (const search of [undefined, '', '?simular=xyz', '?outra=1']) {
    const ctx = loadMesa(search === undefined ? {} : { search });
    assert.strictEqual(ctx.simMode(), null, 'search=' + search);
    setMarket(ctx, { BTC: 0.01, ETH: 0.02, SOL: 0.0, HYPE: 0.01 });
    assert.deepStrictEqual(names(ctx), []);
  }
});

test('8. o switch não mexe nos preços nem na posição', () => {
  const real = loadMesa(), sim = loadMesa({ search: '?simular=queda' });
  for (const c of [real, sim]) setMarket(c, { BTC: 0.01, ETH: 0.02, SOL: 0.0, HYPE: 0.01 });
  assert.strictEqual(sim.chg('bitcoin'), real.chg('bitcoin'));
  const a = real.live(), b = sim.live();
  assert.strictEqual(b.nw.netWorth, a.nw.netWorth);
  assert.strictEqual(b.hf, a.hf);
});

test('9. switch também pelo # da URL', () => {
  const ctx = loadMesa({ search: '', hash: '#simular=queda' });
  assert.strictEqual(ctx.simMode(), 'queda');
  assert.strictEqual(loadMesa({ search: '', hash: '#s-regime' }).simMode(), null);
});

test('10. relatório da rotina (scripts/mesa-report.js) traz a mesma queda da página', () => {
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'scripts', 'mesa-report.js'), 'utf8');
  assert.ok(/queda: crashOf\(ctx\)/.test(src), 'mesa-report.js precisa expor o campo "queda"');
  assert.ok(/ctx\.crashDrops\(\)/.test(src), 'a queda do relatório tem que vir do crashDrops da página, não de cópia');
  const ctx = loadMesa(); ctx.S.q = {};
  setMarket(ctx, { BTC: -0.197, ETH: -0.05, SOL: -0.183 });
  const q = JSON.parse(JSON.stringify(ctx.crashDrops().map(x => ({ ativo: x[0], var24h: x[1] }))));
  assert.deepStrictEqual(q.map(x => x.ativo), ['BTC', 'SOL']);
  assert.ok(Math.abs(q[0].var24h + 0.197) < 1e-9);
});
