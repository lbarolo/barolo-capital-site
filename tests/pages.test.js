// Estrutura: todo JS das páginas e dos scripts compila, e as páginas que usam o core
// o carregam antes de usar. Pega o tipo de erro que já quebrou o site no passado
// (SyntaxError por edição que corrompe um bloco inteiro de <script>).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const H = require('./helpers/extract');

const PAGES = ['index.html', 'portfolio_analytics.html', 'pools.html', 'ferramentas.html', 'relatorio.html', 'mesa.html'];

for (const page of PAGES) {
  test(`${page}: todos os <script> inline compilam`, () => {
    H.inlineScripts(H.read(page)).forEach((src, i) => {
      assert.doesNotThrow(() => new vm.Script(src, { filename: `${page}#script${i}` }), `${page} script #${i}`);
    });
  });
}

test('páginas que usam BaroloCore carregam lib/barolo-core.js antes do primeiro uso', () => {
  for (const page of ['index.html', 'portfolio_analytics.html', 'relatorio.html']) {
    const html = H.read(page);
    const tag = html.indexOf('<script src="lib/barolo-core.js">');
    const use = html.indexOf('BaroloCore.');
    assert.ok(tag > 0, `${page} não carrega o core`);
    assert.ok(use > tag, `${page} usa BaroloCore antes de carregar`);
    assert.ok(html.indexOf('<script src="data.js">') < tag, `${page}: data.js deve vir antes do core`);
  }
});

test('páginas que usam BaroloChain carregam lib/barolo-chain.js antes do primeiro uso', () => {
  for (const page of ['portfolio_analytics.html', 'pools.html', 'mesa.html']) {
    const html = H.read(page);
    const tag = html.indexOf('<script src="lib/barolo-chain.js">');
    const use = html.indexOf('BaroloChain');
    assert.ok(tag > 0, `${page} não carrega lib/barolo-chain.js`);
    assert.ok(html.indexOf('BaroloChain', tag + 60) > tag && use >= tag, `${page} usa BaroloChain antes de carregar`);
    assert.ok(html.indexOf('<script src="data.js">') < tag, `${page}: data.js deve vir antes`);
  }
});

test('as 5 páginas carregam lib/barolo-ui.js no <head>, antes de qualquer BaroloUI.*', () => {
  for (const page of PAGES) {
    const html = H.read(page);
    const tag = html.indexOf('<script src="lib/barolo-ui.js">');
    assert.ok(tag > 0, `${page} não carrega lib/barolo-ui.js`);
    assert.ok(tag < html.indexOf('</head>'), `${page}: lib/barolo-ui.js tem de estar no <head> (evita piscar o tema)`);
    assert.ok(html.indexOf('BaroloUI.') > tag, `${page} usa BaroloUI antes de carregar`);
  }
});

test('as 5 páginas carregam lib/barolo-prices.js no <head>, antes de qualquer BaroloPrices.*', () => {
  for (const page of PAGES) {
    const html = H.read(page);
    const tag = html.indexOf('<script src="lib/barolo-prices.js">');
    assert.ok(tag > 0, `${page} não carrega lib/barolo-prices.js`);
    assert.ok(tag < html.indexOf('</head>'), `${page}: lib/barolo-prices.js deve estar no <head>`);
    assert.ok(html.indexOf('BaroloPrices.') > tag, `${page} usa BaroloPrices antes de carregar`);
  }
});

// Todo onclick="fn(...)" / onclick="Obj.fn(...)" precisa ter o que chamar na página — pega
// botão que ficou apontando para função removida.
test('todo onclick das páginas aponta para algo definido', () => {
  const LIBS = ['lib/barolo-core.js', 'lib/barolo-chain.js', 'lib/barolo-ui.js'].map(f => H.read(f)).join('\n');
  for (const page of PAGES) {
    const html = H.read(page);
    const js = H.inlineScripts(html).join('\n') + '\n' + LIBS;
    const names = [...new Set([...html.matchAll(/onclick="\s*([A-Za-z_$][\w$]*)/g)].map(m => m[1]))]
      // código inline no próprio onclick (var x = …; if …) não é chamada de função
      .filter(n => !['this', 'event', 'document', 'window', 'location', 'history', 'if', 'return',
        'var', 'let', 'const', 'new', 'typeof', 'void', 'function', 'try', 'true', 'false', 'null'].includes(n));
    for (const n of names) {
      const defined = new RegExp('function\\s+' + n + '\\s*\\(|(?:window\\.|\\b(?:var|let|const)\\s+)' + n + '\\s*=|\\b' + n + '\\s*=\\s*(?:function|\\()').test(js);
      assert.ok(defined, `${page}: onclick chama ${n}, que não está definido`);
    }
  }
});

test('scripts Node compilam', () => {
  // recursivo: pega também scripts/lib/ (spot-prices.js e o que vier depois)
  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : (e.name.endsWith('.js') ? [p] : []);
  });
  const files = walk(path.join(H.ROOT, 'scripts'));
  assert.ok(files.length >= 6, 'esperava achar os scripts de cron');
  for (const p of files) {
    const src = fs.readFileSync(p, 'utf8').replace(/^#!.*/, '');
    assert.doesNotThrow(() => vm.compileFunction(src, ['require', 'module', 'exports', '__dirname', '__filename']), p);
  }
});

// Em 12/12/2026 o menu de Emprestimos (bundle) estava sem Mesa e Terminal: pagina nova
// entrou no menu das outras e esta ficou para tras. Aqui todos tem de ser iguais.
test('o menu é o mesmo em todas as páginas internas, inclusive no bundle de empréstimos', () => {
  const links = file => {
    const t = fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
      .split('\\"').join('"').split('\\u002F').join('/');
    const at = t.indexOf('<div class="nav-links');
    assert.ok(at >= 0, file + ': não achei o menu');
    const menu = t.slice(at, t.indexOf('</div>', at));
    return [...menu.matchAll(/<a href="([^"]+)"/g)].map(m => m[1]);
  };
  const expected = links('pools.html');
  for (const file of ['portfolio_analytics.html', 'mesa.html', 'terminal.html', 'ferramentas.html',
    'relatorio.html', 'emprestimos.html']) {
    assert.deepEqual(links(file), expected, file + ': menu diferente do de pools.html');
  }
});

test('gráficos com capital aportado usam a curva com o mês corrente', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'portfolio_analytics.html'), 'utf8').split('\r\n').join('\n');
  for (const nome of ['buildBenchmarkChart', 'buildDcaChart', 'buildPercentGrowthChart', 'buildWealthEvolution', 'computeVsHodl']) {
    const at = html.indexOf('function ' + nome + '(');
    assert.ok(at >= 0, nome + ' sumiu');
    assert.ok(html.slice(at, at + 700).includes('curveNow()'), nome + ': não usa curveNow()');
  }
  assert.ok(!html.includes('invested.push(Math.round(TOTAL_INVESTED))'), 'custo de aquisição não é aporte');
});

test('stables e dívida zeradas não caem no valor de reserva antigo', () => {
  for (const file of ['index.html', 'relatorio.html', 'portfolio_analytics.html']) {
    const html = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
    assert.ok(!/(stablesTotalUSD|debt\.total|_stablesTotalUSD)\)? *\|\| *\d/.test(html), file + ': use typeof number, não ||');
  }
});

// 16/12/2026: o card da secao de ativos mostrava +63,7% escrito a mao, contra -10% no topo.
test('o card de CAGR da landing é calculado, não escrito à mão', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(html, /id="dashCagr">—<\/div>/);
  assert.ok(html.includes("getElementById('dashCagr')"), 'ninguém preenche o card');
});
