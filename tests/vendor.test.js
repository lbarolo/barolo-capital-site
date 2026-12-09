'use strict';
// Bibliotecas de terceiros ficam em lib/vendor/ (sem CDN). Estes testes garantem que:
//  1) cada arquivo bate com o hash gravado em lib/vendor/vendor.json (ninguem mexeu por engano);
//  2) nenhuma pagina nem lib volta a carregar <script> de CDN.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const VENDOR = path.join(ROOT, 'lib', 'vendor');
const manifest = JSON.parse(fs.readFileSync(path.join(VENDOR, 'vendor.json'), 'utf8'));

test('vendor: cada biblioteca confere com o hash do manifesto', () => {
  assert.ok(manifest.files.length >= 4);
  for (const f of manifest.files) {
    const buf = fs.readFileSync(path.join(VENDOR, f.file));
    const sri = 'sha384-' + crypto.createHash('sha384').update(buf).digest('base64');
    assert.equal(sri, f.sha384, `${f.file} diverge do manifesto`);
  }
});

test('vendor: todo arquivo da pasta esta no manifesto (e vice-versa)', () => {
  const na_pasta = fs.readdirSync(VENDOR).filter(n => n.endsWith('.js')).sort();
  const no_manifesto = manifest.files.map(f => f.file).sort();
  assert.deepEqual(na_pasta, no_manifesto);
});

test('vendor: paginas e libs nao carregam script de CDN', () => {
  const CDN = /https?:\/\/(?:cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|unpkg\.com|cdn\.skypack\.dev|esm\.sh|ajax\.googleapis\.com)[^"'\s)]*\.js/g;
  const alvos = fs.readdirSync(ROOT).filter(n => n.endsWith('.html'))
    .concat(fs.readdirSync(path.join(ROOT, 'lib')).filter(n => n.endsWith('.js')).map(n => 'lib/' + n));
  const achados = [];
  for (const rel of alvos) {
    const t = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    for (const m of t.matchAll(CDN)) achados.push(rel + ' -> ' + m[0]);
  }
  assert.deepEqual(achados, [], 'script de CDN encontrado; hospede em lib/vendor/');
});

test('vendor: toda referencia a lib/vendor/ nas paginas existe', () => {
  const faltando = [];
  for (const rel of fs.readdirSync(ROOT).filter(n => n.endsWith('.html'))) {
    const t = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    for (const m of t.matchAll(/lib\/vendor\/([A-Za-z0-9_.-]+\.js)/g)) {
      if (!fs.existsSync(path.join(VENDOR, m[1]))) faltando.push(rel + ' -> ' + m[1]);
    }
  }
  assert.deepEqual(faltando, []);
});
