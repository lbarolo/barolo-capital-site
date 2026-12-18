'use strict';
// scripts/fetch-cardano.js: transforma as respostas da Koios no cardano.json que o site lê.
// As respostas abaixo são do formato real da Koios (testado em 17/12/2026), com valores inventados —
// nada de endereço aqui (o endereço vive só no secret CARDANO_ADDRESS).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { shape, check, cleanAddress } = require('../scripts/fetch-cardano.js');

const base = {
  addressInfo: { balance: '93633924', stake_address: 'x' },
  accountInfo: { status: 'registered', total_balance: '255758344', rewards_available: '1367974' },
  poolInfo: { meta_json: { name: 'Pool Teste', ticker: 'TST' } },
  history: [{ epoch_ros: 1.0 }, { epoch_ros: 2.0 }, { epoch_ros: 3.0 }],
  rewards: [{ earned_epoch: 1, amount: '1000000' }, { earned_epoch: 3, amount: '500000' }, { earned_epoch: 2, amount: '250000' }],
  poolId: 'pool1abcdefghijklmnop'
};

test('shape: converte lovelace em ADA e calcula a média da ROS das épocas', () => {
  const o = shape(base);
  assert.equal(o.adaWallet, 93.633924);
  assert.equal(o.stakedAda, 255.758344);
  assert.equal(o.rewardsAda, 1.367974);
  assert.equal(o.poolTicker, 'TST');
  assert.equal(o.poolApy, '2.00');
  assert.equal(o.totalRewardsEarned, 1.75);
});

test('shape: sem metadados do pool usa o início do id; sem histórico não inventa APY', () => {
  const o = shape(Object.assign({}, base, { poolInfo: null, history: [] }));
  assert.equal(o.poolName, 'pool1abcdefg...');
  assert.equal(o.poolTicker, '—');
  assert.equal(o.poolApy, null);
});

test('shape: conta de stake não registrada → delegado e rewards zerados', () => {
  const o = shape(Object.assign({}, base, { accountInfo: { status: 'not registered', total_balance: '999', rewards_available: '9' } }));
  assert.equal(o.stakedAda, 0);
  assert.equal(o.rewardsAda, 0);
  assert.equal(o.adaWallet, 93.633924);
});

test('check: recusa saldo zerado, negativo ou absurdo (não sobrescreve arquivo bom com lixo)', () => {
  assert.doesNotThrow(() => check(shape(base)));
  assert.throws(() => check(shape(Object.assign({}, base, { addressInfo: { balance: '0' }, accountInfo: null }))), /saldo zero/);
  assert.throws(() => check({ adaWallet: -1, stakedAda: 1, rewardsAda: 0, totalRewardsEarned: 0 }), /fora do plausível/);
  assert.throws(() => check({ adaWallet: 1e12, stakedAda: 1, rewardsAda: 0, totalRewardsEarned: 0 }), /fora do plausível/);
  assert.throws(() => check({ adaWallet: NaN, stakedAda: 1, rewardsAda: 0, totalRewardsEarned: 0 }), /fora do plausível/);
});

test('cardano.json publicado: só saldos — nenhum endereço', () => {
  const f = path.join(__dirname, '..', 'cardano.json');
  assert.ok(fs.existsSync(f), 'cardano.json não existe');
  const txt = fs.readFileSync(f, 'utf8');
  assert.ok(!/addr1|stake1|pool1/.test(txt), 'cardano.json não pode conter endereço');
  const j = JSON.parse(txt);
  for (const k of ['adaWallet', 'stakedAda', 'rewardsAda', 'totalRewardsEarned']) assert.ok(typeof j[k] === 'number' && j[k] >= 0, k);
  assert.ok(j.generatedAt && !isNaN(new Date(j.generatedAt)));
});

test('o robô exige o secret e não imprime o endereço', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'fetch-cardano.js'), 'utf8');
  assert.match(src, /process\.env\.CARDANO_ADDRESS/);
  // pode logar só o tamanho (addr.length) e o prefixo genérico de 4 letras; nunca o endereço
  assert.doesNotMatch(src, /console\.(log|warn|error)\([^\n]*\baddr\b(?!\.length|\.slice\(0, 4\))/, 'não logar o endereço');
});

test('cleanAddress: tira espaço, quebra de linha e aspas do secret colado', () => {
  assert.equal(cleanAddress('addr1abc\n'), 'addr1abc');
  assert.equal(cleanAddress('  addr1abc \r\n'), 'addr1abc');
  assert.equal(cleanAddress('"addr1abc"'), 'addr1abc');
  assert.equal(cleanAddress(undefined), '');
});
