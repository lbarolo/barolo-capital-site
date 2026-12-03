/* Carrega o <script> principal da mesa.html num vm com DOM falso, SEM rede.
 * Usado por tests/mesa.test.js e tests/mesa-crash.test.js. `opts.search` simula a query string
 * da URL (ex.: '?simular=queda'); sem ela, a página roda como se não houvesse location. */
'use strict';
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');

const readJSON = f => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')); } catch (e) { return null; } };
function fakeDocument() {
  const els = {}, vals = { labH: '30', labK: '1.5', labCap: '', sE: '0', sS: '0', sB: '0' };
  const mk = id => ({ id, innerHTML: '', textContent: '', value: vals[id] != null ? vals[id] : '', placeholder: '', style: {},
    children: [], firstChild: { appendChild() {} }, classList: { toggle() {}, add() {}, remove() {} },
    scrollIntoView() {}, appendChild() {}, querySelectorAll: () => [] });
  return { getElementById: id => (els[id] = els[id] || mk(id)), querySelector: () => null, querySelectorAll: () => [],
    addEventListener() {}, createElement: () => mk('x'), documentElement: { getAttribute: () => 'dark' } };
}
function loadMesa(opts) {
  opts = opts || {};
  const win = {};
  const dctx = vm.createContext({ window: win });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), dctx);
  const D = win.BAROLO_DATA;
  const Core = require(path.join(ROOT, 'lib/barolo-core.js'));
  const html = fs.readFileSync(path.join(ROOT, 'mesa.html'), 'utf8');
  const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(x => x.includes('function buildActions'));
  assert.ok(src, 'mesa.html sem o script principal (buildActions)');
  const ctx = vm.createContext({
    console: { log() {}, warn() {}, error() {} }, Intl, Math, Date, JSON, Number, String, Object, Array, isFinite, parseInt, parseFloat, encodeURIComponent,
    fetch: async () => { throw new Error('sem rede no teste'); }, setTimeout() {}, setInterval() {},
    BAROLO_DATA: D, BaroloCore: Core, BaroloChain: {},
    BaroloPrices: { get: async () => ({}), poll() {} }, BaroloUI: { currentTheme: () => 'dark', toggleTheme() {} },
    document: fakeDocument()
  });
  ctx.window = ctx;
  if (opts.search != null || opts.hash != null) ctx.location = { search: opts.search || '', hash: opts.hash || '' };
  vm.runInContext(src, ctx, { filename: 'mesa.html#main' });
  const S = ctx.S;
  S.px = {}; S.q = readJSON('mesa-dados.json'); S.y = readJSON('yields.json'); S.b = readJSON('briefing.json'); S.nw = readJSON('networth-history.json');
  S.L = ctx.live();
  return ctx;
}
module.exports = { loadMesa, readJSON, ROOT };
