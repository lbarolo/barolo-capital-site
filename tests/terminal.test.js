// Terminal Barolo (terminal.html): scripts compilam, o retrato embutido decodifica e a aba está no menu.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const H = require('./helpers/extract');

test('terminal.html: todos os <script> inline compilam', () => {
  H.inlineScripts(H.read('terminal.html')).forEach((src, i) => {
    if (src.trim().startsWith('{')) return; // bloco JSON do retrato
    assert.doesNotThrow(() => new vm.Script(src, { filename: `terminal.html#script${i}` }));
  });
});

test('terminal.html: retrato embutido tem BTC/ETH/SOL com velas 1D e 1S', () => {
  const html = H.read('terminal.html');
  const m = html.match(/<script id="tb-seed" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(m, 'sem bloco tb-seed');
  const seed = JSON.parse(m[1]);
  for (const k of ['BTC', 'ETH', 'SOL']) {
    for (const tf of ['d', 'w']) {
      const [iv, t0, o0, body] = seed[k][tf].split(':');
      assert.ok(/^1[dw]$/.test(iv) && +t0 > 0 && +o0 > 0, `${k}.${tf} cabeçalho`);
      const bars = body.split(';').map(r => r.split(',').map(Number));
      assert.ok(bars.length >= 300, `${k}.${tf} poucas velas`);
      assert.ok(bars.every(b => b.length === 4 && b.every(Number.isFinite) && b[0] >= b[1]), `${k}.${tf} vela inválida`);
    }
  }
});

test('aba Terminal no menu das páginas', () => {
  for (const p of ['pools.html', 'portfolio_analytics.html', 'ferramentas.html', 'relatorio.html', 'mesa.html', 'terminal.html'])
    assert.ok(H.read(p).includes('href="terminal.html"'), `${p} sem link para terminal.html`);
});
