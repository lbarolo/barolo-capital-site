/* Gráfico de compras da Mesa (lib/barolo-buychart.js + compras.js).
 * Pedido do Lucas (03/12/2026): tirar o TradingView e pôr ETH, BTC e SOL com os pontos onde ele comprou,
 * em diário / semanal / mensal, com preço ao vivo. Escrito ANTES do código (TDD). Cenários:
 *   1. vela da Binance vira {time (s), open, high, low, close};
 *   2. compra cai na vela certa: diário = dia UTC, semanal = segunda-feira UTC (como a Binance), mensal = dia 1;
 *   3. velas diárias viram semanais e mensais (abre a 1ª, fecha a última, máxima e mínima do período) —
 *      é o caminho de reserva quando só a Coinbase responde (ela não tem vela semanal/mensal);
 *   4. várias compras na mesma vela viram UM marcador: soma de US$ e de qty, preço médio ponderado;
 *   5. preço médio das compras = US$ total / qty total, e a distância do preço atual;
 *   6. tick ao vivo atualiza a última vela ou abre uma nova, nunca reescreve o passado;
 *   7. compras.js consistente: data válida e não futura, preço/qty/US$ > 0, preço × qty ≈ US$,
 *      só BTC/ETH/SOL, em ordem de data;
 *   8. a Mesa não carrega mais o TradingView e carrega compras.js + a lib; os dois vão ao ar (build-pages). */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const BC = require(path.join(ROOT, 'lib/barolo-buychart.js'));
const plain = x => JSON.parse(JSON.stringify(x));
const sec = s => Date.parse(s + 'T00:00:00Z') / 1000;

function loadBuys() {
  const ctx = vm.createContext({ window: {} });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'compras.js'), 'utf8'), ctx);
  return ctx.window.BAROLO_BUYS;
}

test('1. vela da Binance → barra', () => {
  const rows = [[1795392000000, '1724.34', '1845.07', '1603.23', '1656.21', '2137178.05', 1795996799999]];
  assert.deepStrictEqual(plain(BC.parseKlines(rows)), [{ time: 1795392000, open: 1724.34, high: 1845.07, low: 1603.23, close: 1656.21 }]);
});

test('2. compra cai na vela certa (UTC; semana começa na segunda, como a Binance)', () => {
  // 03/12/2026 é quinta-feira
  assert.strictEqual(BC.bucketTime('2026-12-03', 'D'), sec('2026-12-03'));
  assert.strictEqual(BC.bucketTime('2026-12-03', 'W'), sec('2026-11-30'));
  assert.strictEqual(BC.bucketTime('2026-11-30', 'W'), sec('2026-11-30'), 'segunda é o próprio início');
  assert.strictEqual(BC.bucketTime('2026-12-06', 'W'), sec('2026-11-30'), 'domingo fecha a semana');
  assert.strictEqual(BC.bucketTime('2026-12-03', 'M'), sec('2026-12-01'));
  // a semana da Binance de fato abre na segunda: 1795392000 = 23/11/2026
  assert.strictEqual(BC.bucketTime('2026-11-25', 'W'), 1795392000);
});

test('3. diário → semanal e mensal', () => {
  const day = (d, o, h, l, c) => ({ time: sec(d), open: o, high: h, low: l, close: c });
  const daily = [
    day('2026-11-29', 10, 11, 9, 10.5),            // domingo: semana anterior
    day('2026-11-30', 20, 25, 19, 22),             // segunda
    day('2026-12-01', 22, 30, 18, 28),
    day('2026-12-06', 28, 29, 15, 16)              // domingo: fecha a semana de 30/11
  ];
  assert.deepStrictEqual(plain(BC.aggregate(daily, 'W')), [
    { time: sec('2026-11-23'), open: 10, high: 11, low: 9, close: 10.5 },
    { time: sec('2026-11-30'), open: 20, high: 30, low: 15, close: 16 }
  ]);
  assert.deepStrictEqual(plain(BC.aggregate(daily, 'M')), [
    { time: sec('2026-11-01'), open: 10, high: 25, low: 9, close: 22 },
    { time: sec('2026-12-01'), open: 22, high: 30, low: 15, close: 16 }
  ]);
  assert.deepStrictEqual(plain(BC.aggregate(daily, 'D')), plain(daily), 'diário passa direto');
});

test('4. compras da mesma vela viram um marcador, com preço médio ponderado', () => {
  const buys = [
    { d: '2026-11-20', p: 1665.46, q: 0.060043514, usd: 100 },
    { d: '2026-11-20', p: 1590.68, q: 0.062866196, usd: 100 },
    { d: '2026-11-15', p: 1834.95, q: 0.027248689, usd: 50 }
  ];
  const D = plain(BC.buyMarkers(buys, 'D'));
  assert.strictEqual(D.length, 2);
  assert.strictEqual(D[0].time, sec('2026-11-15'), 'em ordem de tempo');
  assert.strictEqual(D[1].n, 2);
  assert.strictEqual(D[1].usd, 200);
  assert.ok(Math.abs(D[1].price - 200 / (0.060043514 + 0.062866196)) < 1e-9);
  const W = plain(BC.buyMarkers(buys, 'W'));          // 15/11 é domingo (semana de 09/11); 20/11 é sexta (semana de 16/11)
  assert.deepStrictEqual(W.map(m => m.time), [sec('2026-11-09'), sec('2026-11-16')]);
  const M = plain(BC.buyMarkers(buys, 'M'));
  assert.strictEqual(M.length, 1);
  assert.strictEqual(M[0].n, 3);
  assert.strictEqual(M[0].usd, 250);
});

test('5. preço médio das compras e distância do preço atual', () => {
  const buys = [{ d: '2026-01-01', p: 100, q: 1, usd: 100 }, { d: '2026-02-01', p: 50, q: 2, usd: 100 }];
  const s = plain(BC.summary(buys, 75));
  assert.strictEqual(s.n, 2);
  assert.strictEqual(s.usd, 200);
  assert.strictEqual(s.qty, 3);
  assert.ok(Math.abs(s.avg - 200 / 3) < 1e-12);
  assert.ok(Math.abs(s.vsAvg - (75 / (200 / 3) - 1)) < 1e-12);
  assert.strictEqual(BC.summary([], 75).avg, null);
  assert.strictEqual(BC.summary(buys, null).vsAvg, null);
});

test('6. tick ao vivo: atualiza a última vela ou abre uma nova, sem mexer no passado', () => {
  const bars = [{ time: 100, open: 1, high: 2, low: 1, close: 2 }, { time: 200, open: 2, high: 3, low: 2, close: 3 }];
  BC.applyTick(bars, { time: 200, open: 2, high: 4, low: 2, close: 3.5 });
  assert.deepStrictEqual(plain(bars[1]), { time: 200, open: 2, high: 4, low: 2, close: 3.5 });
  BC.applyTick(bars, { time: 300, open: 3.5, high: 3.6, low: 3.4, close: 3.5 });
  assert.strictEqual(bars.length, 3);
  BC.applyTick(bars, { time: 100, open: 9, high: 9, low: 9, close: 9 });
  assert.strictEqual(bars[0].close, 2, 'tick velho é ignorado');
  assert.strictEqual(bars.length, 3);
});

test('7. compras.js consistente', () => {
  const B = loadBuys();
  assert.ok(B, 'compras.js não define window.BAROLO_BUYS');
  assert.deepStrictEqual(Object.keys(B.assets).sort(), ['BTC', 'ETH', 'SOL']);
  const hoje = new Date().toISOString().slice(0, 10);
  for (const [k, list] of Object.entries(B.assets)) {
    assert.ok(list.length > 0, k + ' sem compras');
    let prev = '';
    for (const b of list) {
      const id = k + ' ' + b.d;
      assert.match(b.d, /^\d{4}-\d{2}-\d{2}$/, id);
      assert.ok(!isNaN(Date.parse(b.d)) && b.d <= hoje, id + ' data inválida ou futura');
      assert.ok(b.d >= prev, id + ' fora de ordem');
      prev = b.d;
      assert.ok(b.p > 0 && b.q > 0 && b.usd > 0, id + ' com zero');
      assert.ok(Math.abs(b.p * b.q - b.usd) / b.usd < 0.02, id + ': preço × qty não bate com US$');
    }
  }
});

test('8. Mesa sem TradingView, com compras.js e a lib, e os dois vão ao ar', () => {
  const html = fs.readFileSync(path.join(ROOT, 'mesa.html'), 'utf8');
  assert.doesNotMatch(html, /tradingview\.com/i, 'ainda carrega o widget do TradingView');
  assert.match(html, /<script src="compras\.js"><\/script>/);
  assert.match(html, /<script src="lib\/barolo-buychart\.js"><\/script>/);
  const { FILES, DIRS } = require(path.join(ROOT, 'scripts/build-pages.js'));
  assert.ok(FILES.includes('compras.js'), 'compras.js fora do build-pages');
  assert.ok((DIRS || []).includes('lib'), 'lib/ fora do build-pages');
});

test('9. portfolio também mostra o gráfico de compras (pedido de 03/12/2026)', () => {
  const html = fs.readFileSync(path.join(ROOT, 'portfolio_analytics.html'), 'utf8');
  assert.match(html, /<script src="compras\.js"><\/script>/);
  assert.match(html, /<script src="lib\/barolo-buychart\.js"><\/script>/);
  assert.match(html, /id="bcwrap"/);
  assert.match(html, /PBC\.chart\.refreshTheme\(\)/, 'troca de tema não repinta o gráfico');
});
