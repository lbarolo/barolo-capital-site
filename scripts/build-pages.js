#!/usr/bin/env node
/**
 * Monta a pasta _site/ com SÓ os arquivos que o site precisa para funcionar.
 * É o que o workflow pages.yml publica no GitHub Pages — o resto do repositório
 * (CLAUDE.md, QUANT.md, agentes/, tests/, scripts/, .claude/ ...) deixa de ser
 * servido no domínio.
 *
 * Uso:   node scripts/build-pages.js [pastaDeSaida]      (padrão: _site)
 *
 * Arquivo novo que o site passa a usar? Acrescente em FILES (ou DIRS) abaixo.
 * O teste tests/pages-build.test.js falha se uma página referenciar algo que
 * ficou de fora.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const FILES = [
  'index.html', 'portfolio_analytics.html', 'pools.html', 'ferramentas.html',
  'relatorio.html', 'emprestimos.html', 'mesa.html', 'terminal.html',
  'ui-polish.css',
  'data.js', 'diario.js', 'benchmark-data.js', 'compras.js',
  'btc-onchain.json', 'networth-history.json', 'briefing.json', 'mesa-dados.json', 'yields.json', 'cardano.json',
  'robots.txt', 'CNAME', '.nojekyll',
];
const DIRS = ['lib'];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}

// Chaves de API que o navegador precisa usar. No repositório ficam só os marcadores; o valor entra
// aqui, na montagem da versão PUBLICADA, vindo de secrets do GitHub. A chave continua visível no
// DevTools de quem abre o site (é inevitável num site estático): quem protege é a restrição por
// domínio no painel do provedor. Isto só impede a chave de ficar no repositório e no histórico.
const SECRETS = { __ALCHEMY__: 'ALCHEMY_KEY', __HELIUS__: 'HELIUS_KEY' };
const SECRET_OK = /^[A-Za-z0-9_-]{8,128}$/;   // formato de chave; barra aspas e qualquer coisa que quebre o JS

function inject(out, env) {
  const used = {}, unset = [], invalid = [];
  const note = (list, name) => { if (!list.includes(name)) list.push(name); };
  for (const f of walk(out).filter(f => /\.(html|js)$/.test(f) && !/[\\/]lib[\\/]vendor[\\/]/.test(f))) {
    let t = fs.readFileSync(f, 'utf8'), changed = false;
    for (const [mark, name] of Object.entries(SECRETS)) {
      if (!t.includes(mark)) continue;
      const v = env[name];
      if (!v) { note(unset, name); continue; }
      if (!SECRET_OK.test(v)) { note(invalid, name); continue; }
      t = t.split(mark).join(v); changed = true; used[name] = (used[name] || 0) + 1;
    }
    if (changed) fs.writeFileSync(f, t);
  }
  return { used, unset, invalid };
}

function build(outDir, env = process.env) {
  const out = path.resolve(outDir);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const missing = [];
  for (const f of FILES) {
    const src = path.join(ROOT, f);
    if (f === '.nojekyll') { fs.writeFileSync(path.join(out, f), ''); continue; }
    if (!fs.existsSync(src)) { missing.push(f); continue; }
    fs.copyFileSync(src, path.join(out, f));
  }
  for (const d of DIRS) fs.cpSync(path.join(ROOT, d), path.join(out, d), { recursive: true });
  const secrets = inject(out, env);
  return { out, missing, files: walk(out), secrets };
}

// Referências locais (src/href/fetch/strings) a arquivos com extensão do site.
const REF_RE = /(?:src=|href=|fetch\(|['"])\s*['"]?((?:lib\/vendor\/[A-Za-z0-9_.-]+?|(?:\.\/)?(?:lib\/)?[A-Za-z0-9_-]+)\.(?:js|css|json|html))['"]/g;

function brokenRefs(out) {
  const bad = new Set();
  let refs = 0;
  // lib/vendor = código de terceiros (strings internas como require('chart.js') não são referências do site)
  for (const f of walk(out).filter(f => /\.(html|js)$/.test(f) && !/[\\/]lib[\\/]vendor[\\/]/.test(f))) {
    const t = fs.readFileSync(f, 'utf8');
    let m;
    REF_RE.lastIndex = 0;
    while ((m = REF_RE.exec(t))) {
      const r = m[1].replace(/^\.\//, '');
      refs++;
      if (!fs.existsSync(path.join(out, r))) bad.add(path.basename(f) + ' -> ' + r);
    }
  }
  return { refs, bad: [...bad] };
}

module.exports = { FILES, DIRS, ROOT, SECRETS, build, inject, brokenRefs, walk };

if (require.main === module) {
  const { out, missing, files, secrets } = build(process.argv[2] || '_site');
  const { refs, bad } = brokenRefs(out);
  const kb = Math.round(files.reduce((s, f) => s + fs.statSync(f).size, 0) / 1024);
  console.log(`_site: ${files.length} arquivos, ${kb} KB, ${refs} referências`);
  const faltam = secrets.unset.concat(secrets.invalid);
  if (faltam.length) {
    const msg = 'Chave(s) sem valor válido: ' + faltam.join(', ') + ' (marcadores ficaram no site). Crie em Settings > Secrets and variables > Actions.';
    if (process.env.GITHUB_ACTIONS === 'true') { console.error('::error::' + msg); process.exit(1); }   // não publica site quebrado
    console.warn('AVISO: ' + msg);
  } else console.log('chaves injetadas: ' + (Object.entries(secrets.used).map(([k, n]) => k + ' x' + n).join(', ') || 'nenhuma'));
  if (missing.length) { console.error('Faltando no repositório: ' + missing.join(', ')); process.exit(1); }
  if (bad.length) { console.error('Referências quebradas:\n  ' + bad.join('\n  ')); process.exit(1); }
}
