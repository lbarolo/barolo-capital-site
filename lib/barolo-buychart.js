/* lib/barolo-buychart.js — gráfico de velas com as compras do Lucas marcadas (ETH, BTC, SOL).
 * Usado pela Mesa (mesa.html → seção Gráficos). Feito para servir também no Portfolio depois.
 *
 * Duas camadas:
 *   1. funções PURAS (testadas em tests/buychart.test.js, sem rede nem DOM): bucketTime, parseKlines,
 *      aggregate, buyMarkers, summary, applyTick;
 *   2. `create(el, opts)` — desenha com a lightweight-charts 4.2.3 (TradingView, licença Apache 2.0,
 *      carregada pela página) e busca as velas.
 *
 * DADOS DE VELA: Binance (`/api/v3/klines`, CORS aberto, sem chave) — tem vela diária, semanal e mensal
 * prontas, e um canal ao vivo (websocket) que atualiza a vela corrente a cada segundo. Se a Binance não
 * responder, a reserva é a Coinbase (só vela diária: a semanal e a mensal saem de `aggregate`) com o preço
 * atualizado por consulta a cada 15 s. Tudo em UTC: a semana da Binance abre na segunda 00:00 UTC.
 * Nenhum endereço ou identificador vai em URL — só o par de moedas. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BaroloBuyChart = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var DAY = 86400;
  var SYM = { BTC: 'BTCUSDT', ETH: 'ETHUSDT', SOL: 'SOLUSDT' };
  var CB = { BTC: 'BTC-USD', ETH: 'ETH-USD', SOL: 'SOL-USD' };
  var INTERVAL = { D: '1d', W: '1w', M: '1M' };

  /* ─── funções puras ─────────────────────────────────────────────────────── */
  function toSec(d) {                       // 'AAAA-MM-DD' (UTC) ou segundos
    return typeof d === 'number' ? d : Date.parse(d + 'T00:00:00Z') / 1000;
  }
  // Início (em segundos UTC) da vela que contém a data, no tempo gráfico tf ('D' | 'W' | 'M').
  function bucketTime(d, tf) {
    var s = Math.floor(toSec(d) / DAY) * DAY;
    if (tf === 'W') {
      var dow = new Date(s * 1000).getUTCDay();          // 0 = domingo
      return s - ((dow + 6) % 7) * DAY;                   // volta até a segunda
    }
    if (tf === 'M') { var x = new Date(s * 1000); return Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), 1) / 1000; }
    return s;
  }
  function parseKlines(rows) {
    return (rows || []).map(function (r) {
      return { time: Math.round(r[0] / 1000), open: +r[1], high: +r[2], low: +r[3], close: +r[4] };
    });
  }
  // Junta velas (de qualquer tempo menor) no tempo tf. 'D' devolve uma cópia ordenada.
  function aggregate(bars, tf) {
    var out = [], cur = null;
    bars.slice().sort(function (a, b) { return a.time - b.time; }).forEach(function (b) {
      var t = tf === 'D' ? b.time : bucketTime(b.time, tf);
      if (!cur || cur.time !== t) { cur = { time: t, open: b.open, high: b.high, low: b.low, close: b.close }; out.push(cur); }
      else { cur.high = Math.max(cur.high, b.high); cur.low = Math.min(cur.low, b.low); cur.close = b.close; }
    });
    return out;
  }
  // Compras da mesma vela viram um ponto: soma de US$ e qty, preço médio ponderado, lista das compras.
  function buyMarkers(buys, tf) {
    var by = {};
    (buys || []).forEach(function (b) {
      var t = bucketTime(b.d, tf), m = by[t] || (by[t] = { time: t, n: 0, usd: 0, qty: 0, price: 0, items: [] });
      m.n++; m.usd += b.usd; m.qty += b.q; m.items.push(b);
    });
    return Object.keys(by).map(function (k) { var m = by[k]; m.price = m.usd / m.qty; return m; })
      .sort(function (a, b) { return a.time - b.time; });
  }
  function summary(buys, price) {
    var usd = 0, qty = 0;
    (buys || []).forEach(function (b) { usd += b.usd; qty += b.q; });
    var avg = qty > 0 ? usd / qty : null;
    return { n: (buys || []).length, usd: usd, qty: qty, avg: avg, vsAvg: avg && price > 0 ? price / avg - 1 : null };
  }
  // Tick ao vivo: mesma vela → substitui; vela nova → acrescenta; vela antiga → ignora. Devolve a barra aplicada.
  function applyTick(bars, tick) {
    var last = bars[bars.length - 1];
    if (!last || tick.time > last.time) { bars.push(tick); return tick; }
    if (tick.time === last.time) { bars[bars.length - 1] = tick; return tick; }
    return null;
  }

  /* ─── rede ──────────────────────────────────────────────────────────────── */
  async function getJSON(url) {
    var r = await fetch(url);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  // Binance: até 4 páginas de 1000 velas a partir de `from` (segundos).
  async function binanceBars(asset, tf, from) {
    var out = [], start = from * 1000;
    for (var page = 0; page < 4; page++) {
      var rows = await getJSON('https://api.binance.com/api/v3/klines?symbol=' + SYM[asset] + '&interval=' + INTERVAL[tf] + '&limit=1000&startTime=' + start);
      var bars = parseKlines(rows);
      out = out.concat(bars);
      if (rows.length < 1000) break;
      start = rows[rows.length - 1][6] + 1;            // close time da última + 1 ms
    }
    if (!out.length) throw new Error('sem velas');
    return out;
  }
  // Coinbase: velas diárias (300 por chamada), da mais nova para trás até `from`.
  async function coinbaseDaily(asset, from) {
    var out = [], end = Math.floor(Date.now() / 1000);
    for (var page = 0; page < 10 && end > from; page++) {
      var start = Math.max(from, end - 299 * DAY);
      var rows = await getJSON('https://api.exchange.coinbase.com/products/' + CB[asset] + '/candles?granularity=86400&start=' +
        new Date(start * 1000).toISOString() + '&end=' + new Date(end * 1000).toISOString());
      rows.forEach(function (r) { out.push({ time: r[0], open: r[3], high: r[2], low: r[1], close: r[4] }); });   // [t, low, high, open, close, vol]
      end = start - DAY;
    }
    if (!out.length) throw new Error('sem velas');
    var seen = {};
    return out.filter(function (b) { return seen[b.time] ? false : (seen[b.time] = true); }).sort(function (a, b) { return a.time - b.time; });
  }
  async function loadBars(asset, tf, from) {
    try { return { bars: await binanceBars(asset, tf, from), src: 'binance' }; }
    catch (e) { return { bars: aggregate(await coinbaseDaily(asset, from), tf), src: 'coinbase' }; }
  }

  /* ─── desenho ───────────────────────────────────────────────────────────── */
  function css(name, fb) {
    try { var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); return v || fb; } catch (e) { return fb; }
  }
  function fmt(v) {
    if (v == null || !isFinite(v)) return '—';
    var d = v >= 1000 ? 0 : v >= 10 ? 2 : 3;
    return 'US$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function fmtDate(t) { var d = new Date(t * 1000); return ('0' + d.getUTCDate()).slice(-2) + '/' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '/' + d.getUTCFullYear(); }

  // opts: { buys: {ETH:[…],…}, onUpdate(info) } → controlador { show(asset, tf), refreshTheme(), destroy() }
  function create(el, opts) {
    var LC = window.LightweightCharts;
    if (!LC) throw new Error('lightweight-charts não carregou');
    opts = opts || {};
    var chart, series, priceLine, ws, poll, cache = {}, state = { asset: null, tf: null, bars: [], markers: [], src: null, price: null }, seq = 0;
    var tip = document.createElement('div');
    tip.className = 'bc-tip'; tip.hidden = true;
    el.style.position = 'relative';

    function theme() {
      var text = css('--muted', '#8a7a62'), grid = css('--border', '#2a2620');
      return { layout: { background: { type: 'solid', color: 'transparent' }, textColor: text, fontFamily: 'JetBrains Mono, monospace', fontSize: 11 },
        grid: { vertLines: { color: grid }, horzLines: { color: grid } },
        rightPriceScale: { borderColor: grid }, timeScale: { borderColor: grid, timeVisible: false },
        crosshair: { mode: 0 } };
    }
    function build() {
      el.innerHTML = '';
      chart = LC.createChart(el, Object.assign({ autoSize: true, localization: { locale: 'pt-BR', priceFormatter: function (p) { return p.toLocaleString('pt-BR', { maximumFractionDigits: p >= 1000 ? 0 : 2 }); } } }, theme()));
      series = chart.addCandlestickSeries({ upColor: '#3fb950', downColor: '#f85149', borderVisible: false, wickUpColor: '#3fb950', wickDownColor: '#f85149' });
      el.appendChild(tip);
      chart.subscribeCrosshairMove(onMove);
    }
    function onMove(p) {
      if (!p || !p.time || !p.point) { tip.hidden = true; return; }
      var m = state.byTime && state.byTime[p.time], bar = p.seriesData && p.seriesData.get(series);
      if (!m) { tip.hidden = true; return; }
      var tf = state.tf, head = tf === 'D' ? fmtDate(p.time) : (tf === 'W' ? 'semana de ' : 'mês de ') + fmtDate(p.time).slice(tf === 'M' ? 3 : 0);
      tip.innerHTML = '<b>' + head + '</b>' + (bar ? '<span>fechou ' + fmt(bar.close) + '</span>' : '') +
        '<div class="bc-tip-h">' + m.n + (m.n > 1 ? ' compras' : ' compra') + ' · ' + fmt(m.usd) + ' · médio ' + fmt(m.price) + '</div>' +
        m.items.slice(0, 8).map(function (b) { return '<div>' + b.d.split('-').reverse().join('/') + ' · ' + fmt(b.p) + ' · ' + fmt(b.usd) + '</div>'; }).join('') +
        (m.items.length > 8 ? '<div>+' + (m.items.length - 8) + ' outras</div>' : '');
      tip.hidden = false;
      var x = Math.min(p.point.x + 14, el.clientWidth - tip.offsetWidth - 6), y = Math.max(6, p.point.y - tip.offsetHeight - 10);
      tip.style.left = Math.max(6, x) + 'px'; tip.style.top = y + 'px';
    }
    function stopLive() {
      if (ws) { ws.onclose = null; try { ws.close(); } catch (e) {} ws = null; }
      if (poll) { clearInterval(poll); poll = null; }
    }
    function tick(bar) {
      var applied = applyTick(state.bars, bar);
      if (!applied) return;
      series.update(applied);
      state.price = applied.close;
      if (opts.onUpdate) opts.onUpdate(info());
    }
    function startLive(my) {
      stopLive();
      var asset = state.asset, tf = state.tf;
      function pollFallback() {
        if (poll) return;
        poll = setInterval(async function () {
          if (my !== seq || document.hidden) return;
          try {
            var j = await getJSON('https://api.exchange.coinbase.com/products/' + CB[asset] + '/ticker'), px = +j.price, last = state.bars[state.bars.length - 1];
            if (!(px > 0) || !last) return;
            var t = bucketTime(Math.floor(Date.now() / 1000), tf);
            tick(t > last.time ? { time: t, open: last.close, high: Math.max(last.close, px), low: Math.min(last.close, px), close: px }
              : { time: last.time, open: last.open, high: Math.max(last.high, px), low: Math.min(last.low, px), close: px });
          } catch (e) {}
        }, 15000);
      }
      if (state.src !== 'binance' || !('WebSocket' in window)) { pollFallback(); return; }
      try {
        ws = new WebSocket('wss://stream.binance.com:9443/ws/' + SYM[asset].toLowerCase() + '@kline_' + INTERVAL[tf]);
        ws.onmessage = function (ev) {
          if (my !== seq) return;
          var k = JSON.parse(ev.data).k;
          if (k) tick({ time: Math.round(k.t / 1000), open: +k.o, high: +k.h, low: +k.l, close: +k.c });
        };
        ws.onclose = ws.onerror = function () { if (my === seq) { ws = null; pollFallback(); } };
      } catch (e) { pollFallback(); }
    }
    function info() {
      var buys = (opts.buys || {})[state.asset] || [];
      return { asset: state.asset, tf: state.tf, src: state.src, price: state.price, summary: summary(buys, state.price), loading: !!state.loading, error: state.error || null };
    }
    function paint() {
      var bars = state.bars, first = bars.length ? bars[0].time : 0, last = bars.length ? bars[bars.length - 1].time : 0;
      series.setData(bars.slice());
      var markers = state.markers.filter(function (m) { return m.time >= first && m.time <= last; });
      state.byTime = {}; markers.forEach(function (m) { state.byTime[m.time] = m; });
      series.setMarkers(markers.map(function (m) {
        return { time: m.time, position: 'belowBar', color: '#3fb950', shape: 'arrowUp', size: m.n > 1 ? 1.3 : 1,
          text: state.tf === 'M' ? '$' + Math.round(m.usd) : '' };   // valor escrito só no mensal: no diário e no semanal embola — o detalhe vem no mouse
      }));
      if (priceLine) { series.removePriceLine(priceLine); priceLine = null; }
      var s = summary((opts.buys || {})[state.asset] || [], state.price);
      if (s.avg) priceLine = series.createPriceLine({ price: s.avg, color: css('--accent', '#c9a050'), lineWidth: 1, lineStyle: 2, axisLabelVisible: true, title: 'médio' });
      var n = bars.length, span = state.tf === 'D' ? 365 : state.tf === 'W' ? 160 : n;
      chart.timeScale().setVisibleLogicalRange({ from: Math.max(0, n - span), to: n + 3 });
    }

    async function show(asset, tf) {
      var my = ++seq;
      stopLive();
      state.asset = asset; state.tf = tf; state.error = null; state.loading = true;
      if (opts.onUpdate) opts.onUpdate(info());
      var buys = (opts.buys || {})[asset] || [];
      var from = bucketTime(buys.length ? buys[0].d : '2021-01-01', 'M') - 62 * DAY;     // ~2 meses antes da 1ª compra
      var key = asset + tf, c = cache[key];
      try {
        if (!c || Date.now() - c.at > 5 * 60e3) { var r = await loadBars(asset, tf, from); c = cache[key] = { bars: r.bars, src: r.src, at: Date.now() }; }
      } catch (e) { if (my === seq) { state.loading = false; state.error = 'Binance e Coinbase não responderam'; if (opts.onUpdate) opts.onUpdate(info()); } return; }
      if (my !== seq) return;
      state.bars = c.bars.slice(); state.src = c.src; state.loading = false;
      state.price = state.bars.length ? state.bars[state.bars.length - 1].close : null;
      state.markers = buyMarkers(buys, tf);
      paint();
      if (opts.onUpdate) opts.onUpdate(info());
      startLive(my);
    }
    build();
    return {
      show: show,
      info: info,
      refreshTheme: function () { if (chart) chart.applyOptions(theme()); if (state.bars.length) paint(); },
      destroy: function () { seq++; stopLive(); if (chart) chart.remove(); chart = null; }
    };
  }

  return { SYM: SYM, bucketTime: bucketTime, parseKlines: parseKlines, aggregate: aggregate, buyMarkers: buyMarkers,
    summary: summary, applyTick: applyTick, create: create, fmt: fmt };
}));
