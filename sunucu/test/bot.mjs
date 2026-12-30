// bot.mjs: ikinci oyuncuyu taklit eder (deneme). Ortam: PORT, SEHIR, AD, SIRKET, SURE(sn), UZAK(m), YAN(m), HIZ(m/sn), MODEL, KORNA, SOZ
const P = process.env, port = P.PORT || 8791, sehir = P.SEHIR || 'mer', sure = +(P.SURE || 20), uzak = +(P.UZAK || 16), yan = +(P.YAN || 0), hiz = +(P.HIZ || 0);
const ws = new WebSocket(`ws://127.0.0.1:${port}/ws?c=${sehir}${P.ODA ? "&o=" + P.ODA : ""}&d=bot-${(P.AD || 'bot').replace(/[^a-z0-9]/gi, '')}-0123456789abcdef`.slice(0, 80), { headers: { Origin: 'http://bot.test' } });
let ben = null, t0 = 0, kur = null, h = 0, l = [0, 0];
const yolla = (t, v) => ws.readyState === 1 && ws.send(JSON.stringify({ t, v }));
const s = { ad: P.AD || 'Deneme Kaptan', co: P.SIRKET || 'Bot Turizm', lv: 5, c: sehir, m: P.MODEL || 'b9', k: [0x1f6f8a, 0xf0f0ec], e: {}, kr: 100, ch: {}, hat: '12 Deneme' };
function basla(q) {
  if (ben) return;
  const ya = q[3], hx = -Math.sin(ya), hz = -Math.cos(ya), sx = Math.cos(ya), sz = -Math.sin(ya);
  ben = { x: q[0] + hx * uzak + sx * yan, z: q[1] + hz * uzak + sz * yan, y: q[2] || 0, ya };
  console.log('bot yerleşti', ben.x.toFixed(1), ben.z.toFixed(1), 'oyuncu', q[0], q[1]);
  yolla('s', s); t0 = Date.now();
  kur = setInterval(() => {
    const dt = .2, hx = -Math.sin(ben.ya), hz = -Math.cos(ben.ya); ben.x += hx * hiz * dt; ben.z += hz * hiz * dt;
    const gec = (Date.now() - t0) / 1000;
    if (P.KORNA && gec > +P.KORNA && !h) h = 1;
    if (P.SOZ && gec > +P.SOZ && !l[0]) l = [12345, 0];
    yolla('p', { d: 's', h, l, q: [+ben.x.toFixed(2), +ben.z.toFixed(2), ben.y, +ben.ya.toFixed(4), hiz, 0, +ben.ya.toFixed(4), 1 | (hiz ? 0 : 2), +ben.x.toFixed(2), +ben.z.toFixed(2), 0, 0, 0] });
    if (gec > sure) { clearInterval(kur); ws.close(); }
  }, 200);
}
ws.onmessage = e => { if (e.data === 'k') return; const m = JSON.parse(e.data); if (m.t === 'hg') { console.log('bot bağlandı', m.oda, 'odada', m.L.length); for (const x of m.L) if (x.p && Array.isArray(x.p.q)) basla(x.p.q); } else if (m.t === 'p' && m.v && Array.isArray(m.v.q)) basla(m.v.q); else if (m.t === 'ret') console.log('bot ret', m.neden); };
ws.onclose = e => { console.log('bot kapandı', e.code); process.exit(0) };
setTimeout(() => { console.log('bot süre doldu', !!ben); process.exit(0) }, (sure + 40) * 1000);
