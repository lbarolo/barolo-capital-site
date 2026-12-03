#!/usr/bin/env node
/* Lança uma compra de ETH, BTC ou SOL no compras.js — é o que põe a seta no gráfico da Mesa (seção Gráficos).
 * Pedido do Lucas (03/12/2026): toda compra mandada na conversa dos aportes (/prints) vai direto para os
 * gráficos. O /prints roda este script junto com a atualização do data.js.
 *
 * Uso:
 *   node scripts/add-compra.js ETH 2026-12-04 --p 1620.50 --q 0.0617 --usd 100 [--nota "aporte de sexta"] [--dry-run]
 *   (basta dois dos três: --p preço pago em US$, --q quantidade BRUTA, --usd custo; o terceiro é calculado)
 *
 * Entra: compra com dinheiro novo OU rotação (USDT/USDC/GHO → ativo). NÃO entra: venda, transferência,
 * yield, ETH que volta de pool. Recusa data futura, preço × qty que não fecha com o US$ (> 2%) e a mesma
 * compra lançada duas vezes. Mantém a ordem de data, as vírgulas e o asOf. */
'use strict';
const fs = require('fs');
const path = require('path');

const ASSETS = ['ETH', 'BTC', 'SOL'];
const LINE = /^(\s*)(\{[^}]*\})\s*,?\s*(\/\/.*)?$/;
const round = (x, n) => Number(Math.round(Number(x + 'e' + n)) + 'e-' + n);
const num = v => (v === undefined || v === null || v === '' ? undefined : Number(v));

function fmtLine(indent, b, comment) {
  return indent + `{ d: '${b.d}', p: ${b.p.toFixed(2)}, q: ${String(b.q)}, usd: ${b.usd.toFixed(2)} }` + (comment ? '   ' + comment : '');
}

function normalize(asset, raw, today) {
  const A = String(asset || '').toUpperCase();
  if (!ASSETS.includes(A)) throw new Error(`ativo "${asset}" — o gráfico só tem ETH, BTC ou SOL`);
  const d = String(raw.d || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || isNaN(Date.parse(d + 'T00:00:00Z')) ||
      new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) !== d) throw new Error(`data inválida: "${d}" (use AAAA-MM-DD)`);
  if (d > today) throw new Error(`data futura: ${d} (hoje é ${today})`);
  let p = num(raw.p), q = num(raw.q), usd = num(raw.usd);
  const have = [p, q, usd].filter(v => v !== undefined).length;
  if (have < 2) throw new Error('informe pelo menos dois de: preço (--p), quantidade (--q), custo (--usd)');
  for (const [k, v] of [['preço', p], ['quantidade', q], ['custo', usd]]) {
    if (v !== undefined && !(v > 0)) throw new Error(`${k} precisa ser maior que zero`);
  }
  if (p === undefined) p = round(usd / q, 2);
  if (q === undefined) q = round(usd / p, 8);
  if (usd === undefined) usd = round(p * q, 2);
  if (Math.abs(p * q - usd) / usd > 0.02) {
    throw new Error(`preço × quantidade não fecha com o custo: ${p} × ${q} = ${(p * q).toFixed(2)} ≠ US$ ${usd} — vírgula deslocada?`);
  }
  return { A, buy: { d, p, q, usd } };
}

/* Devolve { src, buy, asset } com o compras.js novo. Não grava nada. */
function addBuy(src, asset, raw, today, nota) {
  today = today || new Date().toISOString().slice(0, 10);
  const { A, buy } = normalize(asset, raw, today);
  const block = new RegExp(`(\\n[ \\t]*${A}: \\[\\n)([\\s\\S]*?)(\\n[ \\t]*\\])`);
  const m = src.match(block);
  if (!m) throw new Error(`não achei a lista de ${A} no compras.js`);

  const rows = m[2].split('\n').map(line => {
    const lm = line.match(LINE);
    if (!lm) throw new Error(`linha inesperada na lista de ${A}: ${line.trim()}`);
    const o = Function('"use strict";return (' + lm[2] + ')')();
    return { indent: lm[1], raw: lm[2], obj: o, comment: lm[3] || '' };
  });
  // mesma data e dois dos três valores iguais = a mesma compra (o terceiro pode ter vindo calculado)
  const same = r => [Math.abs(r.obj.p - buy.p) < 0.005, Math.abs(r.obj.q - buy.q) <= 1e-8 * Math.max(1, buy.q),
    Math.abs(r.obj.usd - buy.usd) < 0.005].filter(Boolean).length >= 2;
  const dup = rows.find(r => r.obj.d === buy.d && same(r));
  if (dup) throw new Error(`essa compra já está no compras.js: ${A} ${buy.d} ${buy.q} @ ${buy.p}`);

  let at = rows.length;
  while (at > 0 && rows[at - 1].obj.d > buy.d) at--;
  const indent = rows.length ? rows[0].indent : '      ';
  const comment = nota ? '// ' + String(nota).replace(/[\r\n]+/g, ' ').trim() : '';
  rows.splice(at, 0, { indent, obj: buy, comment, fresh: true });

  const body = rows.map((r, i) => {
    const last = i === rows.length - 1;
    const core = r.fresh ? fmtLine(r.indent, r.obj, '') : r.indent + r.raw;
    return core + (last ? '' : ',') + (r.comment ? '   ' + r.comment : '');
  }).join('\n');

  let out = src.replace(block, (_, a, __, c) => a + body + c);
  out = out.replace(/asOf: '(\d{4}-\d{2}-\d{2})'/, (s, cur) => (buy.d > cur ? `asOf: '${buy.d}'` : s));
  return { src: out, buy, asset: A };
}

function parseArgs(argv) {
  const pos = [], o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') o.dry = true;
    else if (a.startsWith('--')) { o[a.slice(2)] = argv[++i]; }
    else pos.push(a);
  }
  return { asset: pos[0], d: pos[1], ...o };
}

if (require.main === module) {
  const a = parseArgs(process.argv.slice(2));
  const file = path.join(__dirname, '..', 'compras.js');
  try {
    const { src, buy, asset } = addBuy(fs.readFileSync(file, 'utf8'), a.asset, { d: a.d, p: a.p, q: a.q, usd: a.usd }, undefined, a.nota);
    if (!a.dry) fs.writeFileSync(file, src);
    global.window = {};
    new Function('window', src)(global.window);
    const list = global.window.BAROLO_BUYS.assets[asset];
    const S = require(path.join(__dirname, '..', 'lib', 'barolo-buychart.js')).summary(list);
    console.log(`${a.dry ? '[dry-run] ' : ''}${asset} ${buy.d}: ${buy.q} @ US$ ${buy.p.toFixed(2)} = US$ ${buy.usd.toFixed(2)}`);
    console.log(`${asset} agora: ${S.n} compras · US$ ${S.usd.toFixed(2)} · preço médio US$ ${S.avg.toFixed(2)}`);
  } catch (e) {
    console.error('ERRO: ' + e.message);
    process.exit(1);
  }
}

module.exports = { addBuy };
