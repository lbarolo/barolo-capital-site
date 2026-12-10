'use strict';
/* mesa-report.js sem internet (achado da rotina de 09/12/2026: o script ficava pendurado ~100 s).
 * Agora: cada chamada de rede tem prazo (MESA_NET_TIMEOUT_MS) e, sem preço NOVO de BTC/ETH/SOL,
 * o script sai com código 2 e a mensagem "sem rede — leitura não feita" em vez de travar ou
 * entregar uma leitura feita com o preço de ontem. Roda sem rede: o fetch é trocado por um stub. */
const test = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');

const ROOT = path.join(__dirname, '..');
const SCRIPT = path.join(ROOT, 'scripts', 'mesa-report.js');

function runWithFetch(stubBody) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mesa-offline-'));
  const stub = path.join(dir, 'stub.js');
  fs.writeFileSync(stub, 'globalThis.fetch = ' + stubBody + ';\n');
  const t0 = Date.now();
  const r = spawnSync(process.execPath, ['-r', stub, SCRIPT], {
    cwd: ROOT, encoding: 'utf8', timeout: 40000,
    env: Object.assign({}, process.env, { MESA_NET_TIMEOUT_MS: '1500' })
  });
  fs.rmSync(dir, { recursive: true, force: true });
  return { status: r.status, signal: r.signal, out: (r.stdout || '') + (r.stderr || ''), ms: Date.now() - t0 };
}

test('1. rede que nunca responde: sai rápido, código 2, "sem rede"', () => {
  const r = runWithFetch('() => new Promise(() => {})');
  assert.strictEqual(r.signal, null, 'o processo travou e foi morto pelo prazo do teste');
  assert.strictEqual(r.status, 2, r.out);
  assert.match(r.out, /sem rede/i);
  assert.ok(r.ms < 30000, 'demorou ' + r.ms + ' ms');
});

test('2. rede que falha na hora (DNS): código 2, "sem rede", sem leitura com preço velho', () => {
  const r = runWithFetch('async () => { throw new TypeError("fetch failed") }');
  assert.strictEqual(r.signal, null, 'o processo travou');
  assert.strictEqual(r.status, 2, r.out);
  assert.match(r.out, /sem rede/i);
  assert.doesNotMatch(r.out, /^COMPRA/m, 'não pode imprimir vereditos sem preço novo');
});
