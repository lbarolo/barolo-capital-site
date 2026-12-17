'use strict';
// Nenhuma chave de API nem identificador sensível pode voltar para o repositório.
// Em 17/12/2026 achamos chaves da Alchemy, Blockfrost e Helius em dezenas de commits (e o CLAUDE.md
// inteiro, que estava no .gitignore mas rastreado). As chaves vivem em secrets do GitHub e entram
// só na publicação (scripts/build-pages.js). Este teste varre os arquivos de texto do projeto.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SKIP_DIR = /^(\.git|node_modules|\.claude|\.agents|_site|fonts|Satoshi-Variable|DIARIO DEFI E PRINTS|EXPORTS SEMANAIS)$/;
const SKIP_FILE = /^(CLAUDE\.md|MONTHLY_UPDATE_WORKFLOW\.md)$/;   // privados / fora do git
const TEXT = /\.(js|html|json|md|yml|yaml|css|txt)$/;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    if (e.isDirectory()) return SKIP_DIR.test(e.name) ? [] : walk(path.join(dir, e.name));
    return TEXT.test(e.name) && !SKIP_FILE.test(e.name) ? [path.join(dir, e.name)] : [];
  });
}
const files = walk(ROOT).filter(f => !/[\\/]lib[\\/]vendor[\\/]/.test(f) && fs.statSync(f).size < 4e6);
const hits = (re) => files.filter(f => re.test(fs.readFileSync(f, 'utf8'))).map(f => path.relative(ROOT, f));

test('nenhuma chave da Alchemy no código (só o marcador)', () => {
  assert.deepStrictEqual(hits(/alchemy\.com\/v2\/(?!__ALCHEMY__)[A-Za-z0-9_-]{12,}/), []);
});
test('nenhuma chave da Helius no código (só o marcador)', () => {
  assert.deepStrictEqual(hits(/api-key=[0-9a-f]{8}-[0-9a-f]{4}-|HELIUS_KEY\s*=\s*'[0-9a-f]{8}-/i), []);
});
// Cardano: o endereço vive no secret CARDANO_ADDRESS; o site só lê cardano.json (saldos, sem endereço).
test('nenhuma chave Blockfrost nem endereço Cardano (addr1…/stake1…) no código', () => {
  assert.deepStrictEqual(hits(/mainnet[A-Za-z0-9]{30,}|addr1[a-z0-9]{50,}|stake1[a-z0-9]{40,}/), []);
});
