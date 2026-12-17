// Testes unitários de lib/barolo-chain.js sobre respostas REAIS gravadas
// (tests/fixtures/chain/responses.json) e sobre respostas montadas para cada regra de sanidade.
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./helpers/sandbox');
const H = require('./helpers/extract');

const D = H.loadData();
const chain = async (opts) => (await S.runBlock('', Object.assign({ withChain: true }, opts)));

// Struct V4 de getUserAccountData com os campos que importam ([2]=HF, [3]=colateral, [4]=dívida).
const word = n => BigInt(n).toString(16).padStart(64, '0');
const struct = ({ hf, coll, debt }) => '0x' + [0n, 0n, hf, coll, debt, 0n, 0n].map(word).join('');
const E18 = 10n ** 18n, E26 = 10n ** 26n, E53 = 10n ** 53n;

test('AAVE: resposta real → HF, colateral e dívida críveis e coerentes com o data.js', async () => {
  const { ctx } = await chain();
  const r = await ctx.BaroloChain.fetchAave();
  assert.ok(r, 'fetchAave devolveu null');
  assert.ok(r.hf > 1 && r.hf < 100, 'HF ' + r.hf);
  assert.ok(r.collateral > r.debt);
  // NAO comparar com D.debt.aave: a fixture foi gravada em 14/09/2026 e a divida real muda toda
  // semana (quitada em 23/10, reaberta com 100 GHO em 12/11). Comparar os dois fazia o teste quebrar
  // a cada movimentacao do Lucas, sinalizando erro onde nao havia. O que importa aqui e que o PARSER
  // le a fixture em escala crivel; o teste seguinte cobre as escalas com valores sinteticos exatos.
  assert.ok(r.debt > 1 && r.debt < 1e6, `dívida fora de escala: ${r.debt}`);
  assert.ok(isFinite(r.collateral) && r.collateral > 100, `colateral fora de escala: ${r.collateral}`);
});

test('AAVE: decodifica o struct V4 nas escalas certas', async () => {
  const { ctx } = await chain();
  const r = ctx.BaroloChain.parseAaveV4(struct({ hf: 8n * E18, coll: 7600n * E26, debt: 763n * E53 }), null);
  // Tolerância relativa: dividir por Math.pow(10, 26) em ponto flutuante dá 7599.999999999999
  // (mesma expressão do código original). O que o teste verifica é a ESCALA de cada campo.
  const near = (a, b) => Math.abs(a - b) / b < 1e-12;
  assert.ok(near(r.collateral, 7600) && near(r.debt, 763) && near(r.hf, 8), JSON.stringify(r));
});

test('AAVE: regras de sanidade descartam resposta impossível em vez de zerar a tela', async () => {
  const { ctx } = await chain();
  const parse = ctx.BaroloChain.parseAaveV4;
  assert.strictEqual(parse(struct({ hf: 5n * E18, coll: 50n * E26, debt: 10n * E53 }), null), null, 'colateral < $100');
  assert.strictEqual(parse(struct({ hf: 2n ** 255n, coll: 5000n * E26, debt: 0n }), null), null, 'dívida zero → HF = uint256.max');
  assert.strictEqual(parse(struct({ hf: 2n * E18, coll: 1000n * E26, debt: 5000n * E53 }), null), null, 'dívida > colateral');
});

test('AAVE: RPC vazio ("0x") ou fora do ar → null', async () => {
  for (const fail of [{ 'alchemy:eth_call:main': 'empty' }, { alchemy: 'network' }, { 'alchemy:eth_call:main': 'rpc-error' }]) {
    const { ctx } = await chain({ fail });
    assert.strictEqual(await ctx.BaroloChain.fetchAave(), null, JSON.stringify(fail));
  }
});

test('AAVE: bluechip com erro não derruba a leitura', async () => {
  const { ctx } = await chain({ fail: { 'alchemy:eth_call:bluechip': 'rpc-error' } });
  assert.ok(await ctx.BaroloChain.fetchAave());
});

test('AAVE: APYs reais entre 0% e 50%', async () => {
  const { ctx } = await chain();
  const r = await ctx.BaroloChain.fetchAaveApys();
  assert.ok(r.usdtSupplyApy > 0 && r.usdtSupplyApy < 50);
  assert.ok(r.usdcBorrowApy > 0 && r.usdcBorrowApy < 50);
});

test('Kamino: resposta real → parser lê o SOL depositado e o LTV fica abaixo da liquidação', async () => {
  const { ctx } = await chain();
  const r = await ctx.BaroloChain.fetchKamino({ withApys: true });
  assert.ok(!r.failed && r.position);
  // ⚠️ NAO comparar com `D.defi.kamino.supply.SOL.qty`: a fixture e um retrato de 14/09/2026
  // (tem ate o USDS, encerrado em 02/10) e o data.js muda a cada deposito ou saque. A versao
  // antiga exigia os dois a 1% de distancia e quebrou no deposito de 0,7623 SOL de 04/11/2026,
  // com o dado CERTO dos dois lados. O que este teste prova e o PARSER: que ele le o campo
  // certo da resposta. Que o data.js esta em dia e papel do /prints (MCP + print), nao daqui.
  const SOL_NA_FIXTURE = 24.963406995080818346;
  assert.ok(Math.abs(r.position.solQty - SOL_NA_FIXTURE) < 1e-9, `SOL ${r.position.solQty}`);
  assert.ok(r.position.ltv > 0.05 && r.position.ltv < D.defi.kamino.liqLtv);
  for (const k of ['sol', 'usds', 'borrow']) assert.ok(r.apys[k] > 0 && r.apys[k] < 50, 'APY ' + k);
});

test('Kamino: sem withApys não pede as reservas', async () => {
  const { ctx, calls } = await chain();
  await ctx.BaroloChain.fetchKamino();
  assert.deepStrictEqual(calls, ['kamino:obligations', 'kamino:loan']);
});

test('Kamino: falha usa a última dívida conhecida e, sem ela, a do data.js (nunca número fixo)', async () => {
  const { ctx } = await chain({ fail: { 'kamino:loan': 'http500' } });
  const r = await ctx.BaroloChain.fetchKamino();
  assert.strictEqual(r.failed, true);
  const win = { BAROLO_DATA: D };
  ctx.BaroloChain.applyKamino(r, win);
  assert.strictEqual(win._liveKaminoDebt, D.debt.kamino);
  const seen = { BAROLO_DATA: D, _liveKaminoDebt: 700 };
  ctx.BaroloChain.applyKamino(r, seen);
  assert.strictEqual(seen._liveKaminoDebt, 700);
});

test('Kamino: depósito abaixo de US$ 100 é descartado sem acionar o fallback', async () => {
  const R = JSON.parse(JSON.stringify(S.RESPONSES));
  R.kamino.loan.loanInfo.collateral.deposits.forEach(d => { d.tokenValue = '10'; });
  const { ctx } = await chain({ responses: R });
  const r = await ctx.BaroloChain.fetchKamino();
  assert.strictEqual(r.position, null);
  assert.strictEqual(r.failed, false);
});

test('Cardano: lê o cardano.json do robô (sem chamar nenhuma API externa)', async () => {
  const { ctx, calls } = await chain();
  const r = await ctx.BaroloChain.fetchCardano();
  assert.ok(r.stakedAda > 0);
  assert.strictEqual(typeof r.poolTicker, 'string');
  assert.strictEqual(r.stale, false);
  assert.deepStrictEqual(calls, ['cardano:file']);
});

test('Cardano: arquivo com mais de 4 dias é marcado como velho (robô parado)', async () => {
  const R = JSON.parse(JSON.stringify(S.RESPONSES));
  R.cardano.generatedAt = new Date(Date.now() - 6 * 864e5).toISOString();
  const { ctx } = await chain({ responses: R });
  const r = await ctx.BaroloChain.fetchCardano();
  assert.strictEqual(r.stale, true);
  assert.ok(r.stakedAda > 0, 'ainda mostra o último dado bom');
});

test('Cardano: arquivo fora do ar ou com campo inválido → null', async () => {
  assert.strictEqual(await (await chain({ fail: { 'cardano:file': 'http500' } })).ctx.BaroloChain.fetchCardano(), null);
  const R = JSON.parse(JSON.stringify(S.RESPONSES)); R.cardano.stakedAda = 'abc';
  assert.strictEqual(await (await chain({ responses: R })).ctx.BaroloChain.fetchCardano(), null);
  R.cardano.stakedAda = -1;
  assert.strictEqual(await (await chain({ responses: R })).ctx.BaroloChain.fetchCardano(), null);
});
