/* scripts/add-compra.js — lança uma compra de ETH/BTC/SOL no compras.js (as setas dos gráficos da Mesa).
 * Pedido do Lucas (03/12/2026): "toda compra que eu fizer, vou jogar lá na conversa dos aportes e ele vai
 * computar e ir direto pra esses gráficos também". O /prints chama este script; escrito ANTES dele (TDD).
 * Cenários:
 *   1. entra na posição certa da data (no meio, no fim), as vírgulas continuam certas e o asOf acompanha;
 *   2. com dois dos três valores (preço, qty, US$) ele calcula o terceiro;
 *   3. recusa: ativo fora de ETH/BTC/SOL, data inválida ou futura, preço × qty que não fecha com o US$,
 *      e a mesma compra duas vezes (lançamento em dobro já aconteceu no CoinGecko em 21/11);
 *   4. a nota vira comentário na linha e o arquivo continua carregando no navegador. */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const vm = require('vm');
const path = require('path');
const { addBuy } = require(path.join(__dirname, '..', 'scripts', 'add-compra.js'));

const SRC = `/* cabeçalho */
window.BAROLO_BUYS = {
  asOf: '2026-12-01',
  assets: {
    ETH: [
      { d: '2026-11-01', p: 2000.00, q: 0.05, usd: 100.00 },
      { d: '2026-11-20', p: 1600.00, q: 0.0625, usd: 100.00 }   // nota antiga
    ],
    BTC: [
      { d: '2026-11-15', p: 65000.00, q: 0.001, usd: 65.00 }
    ],
    SOL: [
      { d: '2026-11-25', p: 66.94, q: 0.74695, usd: 50.00 }
    ]
  }
};
`;
const load = src => { const ctx = vm.createContext({ window: {} }); vm.runInContext(src, ctx); return JSON.parse(JSON.stringify(ctx.window.BAROLO_BUYS)); };
const HOJE = '2026-12-03';

test('1. entra em ordem de data, vírgulas certas, asOf acompanha', () => {
  let out = addBuy(SRC, 'ETH', { d: '2026-11-10', p: 1800, q: 0.05, usd: 90 }, HOJE).src;
  let B = load(out);
  assert.deepStrictEqual(B.assets.ETH.map(b => b.d), ['2026-11-01', '2026-11-10', '2026-11-20']);
  assert.strictEqual(B.asOf, '2026-12-01', 'compra mais antiga que o asOf não o puxa para trás');
  assert.match(out, /usd: 100\.00 \}   \/\/ nota antiga\n/, 'comentário da linha antiga preservado');

  out = addBuy(out, 'ETH', { d: '2026-12-03', p: 1500, q: 0.1, usd: 150 }, HOJE).src;
  B = load(out);
  assert.strictEqual(B.assets.ETH.at(-1).d, '2026-12-03');
  assert.strictEqual(B.asOf, '2026-12-03');
  assert.strictEqual(B.assets.BTC.length, 1, 'outros ativos intocados');

  // mesma data de uma existente: entra depois dela
  out = addBuy(SRC, 'SOL', { d: '2026-11-25', p: 60, q: 1, usd: 60 }, HOJE).src;
  assert.deepStrictEqual(load(out).assets.SOL.map(b => b.p), [66.94, 60]);
});

test('2. com dois dos três valores calcula o terceiro', () => {
  const r1 = addBuy(SRC, 'BTC', { d: '2026-12-02', q: 0.0002, usd: 10 }, HOJE);
  assert.strictEqual(r1.buy.p, 50000);
  const r2 = addBuy(SRC, 'BTC', { d: '2026-12-02', p: 52000, usd: 26 }, HOJE);
  assert.strictEqual(r2.buy.q, 0.0005);
  const r3 = addBuy(SRC, 'BTC', { d: '2026-12-02', p: 52000, q: 0.0005 }, HOJE);
  assert.strictEqual(r3.buy.usd, 26);
  assert.throws(() => addBuy(SRC, 'BTC', { d: '2026-12-02', usd: 26 }, HOJE), /dois/);
});

test('3. recusa o que não pode entrar', () => {
  const ok = { d: '2026-12-02', p: 1500, q: 0.1, usd: 150 };
  assert.throws(() => addBuy(SRC, 'ADA', ok, HOJE), /ETH, BTC ou SOL/);
  assert.throws(() => addBuy(SRC, 'ETH', { ...ok, d: '2026-13-40' }, HOJE), /data/);
  assert.throws(() => addBuy(SRC, 'ETH', { ...ok, d: '2026-12-04' }, HOJE), /futura/);
  assert.throws(() => addBuy(SRC, 'ETH', { ...ok, usd: 1500 }, HOJE), /não fecha/);
  assert.throws(() => addBuy(SRC, 'ETH', { d: '2026-11-20', p: 1600, q: 0.0625, usd: 100 }, HOJE), /já está/);
  assert.throws(() => addBuy(SRC, 'SOL', { d: '2026-11-25', p: 66.94, usd: 50 }, HOJE), /já está/, 'mesma compra com a qty calculada');
  assert.strictEqual(addBuy(SRC, 'eth', ok, HOJE).buy.p, 1500, 'ativo em minúscula vale');
});

test('4. nota vira comentário e o arquivo continua válido', () => {
  const out = addBuy(SRC, 'SOL', { d: '2026-12-01', p: 63, q: 1, usd: 63 }, HOJE, 'aporte de sexta').src;
  assert.match(out, /\{ d: '2026-12-01', p: 63\.00, q: 1, usd: 63\.00 \}   \/\/ aporte de sexta\n    \]/);
  assert.strictEqual(load(out).assets.SOL.length, 2);
});
