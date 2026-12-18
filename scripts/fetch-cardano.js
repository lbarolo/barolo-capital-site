#!/usr/bin/env node
/* Saldo e staking de Cardano → cardano.json (card "ADA Stake" do portfolio_analytics.html).
 *
 * POR QUE É UM ROBÔ (17/12/2026): o site buscava isso na Blockfrost, direto do navegador, com a chave e o
 * endereço dentro do código — e os dois estavam no repositório público. A Blockfrost encerra a API em
 * 31/01/2027 (e a conta não cria projeto novo), e a Koios — que não pede chave — não libera CORS para o
 * navegador (testado). Então o servidor busca e o site só lê este arquivo.
 *
 * O ENDEREÇO NÃO FICA NO REPOSITÓRIO: vem do secret CARDANO_ADDRESS (Settings → Secrets → Actions).
 * O arquivo gerado só tem saldos (informação que o site já mostrava), nunca endereço.
 *
 * Uso: CARDANO_ADDRESS=addr1... node scripts/fetch-cardano.js
 * Falhou? Sai com erro e NÃO mexe no cardano.json (o site segue com o último bom). */
'use strict';
const fs = require('fs');
const path = require('path');

const BASE = 'https://api.koios.rest/api/v1';
const LOVELACE = 1e6;
const APY_EPOCHS = 5;          // média das últimas 5 épocas fechadas (uma só oscila de 1% a 2,5%)
const OUT = path.join(__dirname, '..', 'cardano.json');

async function call(method, p, body, tries = 3) {
  let last;
  for (let i = 1; i <= tries; i++) {
    try {
      const r = await fetch(BASE + p, {
        method, headers: { accept: 'application/json', 'content-type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(90000)
      });
      if (r.ok) return await r.json();
      last = new Error(p.split('?')[0] + ' HTTP ' + r.status);
      if (r.status >= 400 && r.status < 500 && r.status !== 429) throw last;   // erro nosso: repetir não adianta
    } catch (e) { last = e; if (/HTTP 4(?!29)/.test(e.message)) throw e; }
    if (i < tries) await new Promise(res => setTimeout(res, 5000 * i));
  }
  throw last;
}

const ada = v => Number(v || 0) / LOVELACE;

// Monta o conteúdo do arquivo a partir das respostas da Koios. Pura: os testes usam esta função.
function shape({ addressInfo, accountInfo, poolInfo, history, rewards, poolId }) {
  const hasStake = !!(accountInfo && accountInfo.status === 'registered');
  const meta = (poolInfo && poolInfo.meta_json) || {};
  const ros = (history || []).map(h => Number(h && h.epoch_ros)).filter(x => isFinite(x) && x > 0);
  const last20 = (rewards || []).slice().sort((a, b) => b.earned_epoch - a.earned_epoch).slice(0, 20);
  return {
    adaWallet: ada(addressInfo && addressInfo.balance),
    stakedAda: hasStake ? ada(accountInfo.total_balance) : 0,
    rewardsAda: hasStake ? ada(accountInfo.rewards_available) : 0,
    poolName: meta.name || (poolId ? poolId.slice(0, 12) + '...' : '—'),
    poolTicker: meta.ticker || '—',
    poolApy: ros.length ? (ros.reduce((s, x) => s + x, 0) / ros.length).toFixed(2) : null,
    totalRewardsEarned: last20.reduce((s, r) => s + ada(r.amount), 0)
  };
}

// Recusa resultado que não parece saldo de verdade (não sobrescreve um arquivo bom com lixo).
function check(o) {
  for (const k of ['adaWallet', 'stakedAda', 'rewardsAda', 'totalRewardsEarned']) {
    if (!isFinite(o[k]) || o[k] < 0 || o[k] > 1e9) throw new Error(k + ' fora do plausível: ' + o[k]);
  }
  if (o.adaWallet + o.stakedAda <= 0) throw new Error('saldo zero — endereço errado ou Koios devolveu vazio');
  return o;
}

// Secret colado no GitHub costuma levar espaço ou quebra de linha no fim (e aspas, se veio de um JSON).
function cleanAddress(raw) { return String(raw || '').replace(/[\s"']/g, ''); }

async function main() {
  const raw = process.env.CARDANO_ADDRESS;
  if (!raw) throw new Error('o secret CARDANO_ADDRESS não existe ou está vazio (Settings → Secrets → Actions)');
  const addr = cleanAddress(raw);
  // Diagnóstico sem expor o endereço: só tamanho e prefixo genérico.
  if (!/^addr1[a-z0-9]{50,120}$/.test(addr)) throw new Error('CARDANO_ADDRESS não parece um endereço Cardano (' + addr.length + ' caracteres, começa com "' + addr.slice(0, 4) + '"; esperado: addr1…, 58 a 110 caracteres)');
  console.log('endereço aceito (' + addr.length + ' caracteres)');

  const tip = (await call('GET', '/tip'))[0];
  const ai = (await call('POST', '/address_info', { _addresses: [addr] }))[0];
  if (!ai) throw new Error('endereço desconhecido para a Koios');
  let accountInfo = null, poolInfo = null, rewards = [], history = [], poolId = null;
  if (ai.stake_address) {
    accountInfo = (await call('POST', '/account_info', { _stake_addresses: [ai.stake_address] }))[0];
    poolId = accountInfo && accountInfo.delegated_pool;
    try {
      const rw = await call('POST', '/account_rewards', { _stake_addresses: [ai.stake_address] });
      rewards = (rw[0] && rw[0].rewards) || [];
    } catch (e) { console.warn('rewards: ' + e.message); }
    if (poolId) {
      try { poolInfo = (await call('POST', '/pool_info', { _pool_bech32_ids: [poolId] }))[0]; }
      catch (e) { console.warn('pool_info: ' + e.message); }
      for (let back = 2; back < 2 + APY_EPOCHS; back++) {          // época em curso e a anterior ainda não fecharam
        try {
          const h = await call('GET', '/pool_history?_pool_bech32=' + poolId + '&_epoch_no=' + (tip.epoch_no - back));
          if (h[0]) history.push(h[0]);
        } catch (e) { console.warn('pool_history época ' + (tip.epoch_no - back) + ': ' + e.message); }
      }
    }
  }
  const out = check(shape({ addressInfo: ai, accountInfo, poolInfo, history, rewards, poolId }));
  const file = Object.assign({ generatedAt: new Date().toISOString(), epoch: tip.epoch_no, source: 'Koios' }, out);
  fs.writeFileSync(OUT + '.tmp', JSON.stringify(file) + '\n');
  fs.renameSync(OUT + '.tmp', OUT);
  console.log(`cardano.json OK · carteira ${out.adaWallet.toFixed(2)} · delegado ${out.stakedAda.toFixed(2)} · rewards ${out.rewardsAda.toFixed(4)} · ${out.poolTicker} ${out.poolApy || '—'}% (${history.length} épocas)`);
}

module.exports = { shape, check, cleanAddress };
// ::error:: faz a mensagem aparecer na faixa de Annotations do GitHub (legível sem abrir o log).
// A mensagem nunca leva o endereço: só tamanho, prefixo genérico e o nome da chamada que falhou.
if (require.main === module) main().catch(e => { console.error('ERRO ' + e.message); console.log('::error title=Cardano::' + String(e.message).replace(/[\r\n]+/g, ' ')); process.exit(1); });
