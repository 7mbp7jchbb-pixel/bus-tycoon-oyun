// ses.mjs: oda telsizi. Ses yalnız kodlu odada, yalnız o odadakilere gider; boy, hız ve dakika sınırı vardır
import { baslat } from './yerel.mjs';
const port = await baslat(0), W = 'ws://127.0.0.1:' + port, uyu = ms => new Promise(o => setTimeout(o, ms));
let iyi = 0, kotu = 0; const bak = (ad, ok, ek = '') => { ok ? iyi++ : kotu++; console.log((ok ? 'ok   ' : 'HATA ') + ad + (ek !== '' ? '  ' + ek : '')) };
function bag(ad, oda) { const ws = new WebSocket(W + '/ws?c=mer&d=' + ('cihaz-' + ad + '-0123456789abcdef').slice(0, 30) + (oda ? '&o=' + oda : ''), { headers: { Origin: 'http://oyun.test' } }); ws.binaryType = 'arraybuffer'; const o = { ws, id: 0, S: [], M: [], kod: 0 }; ws.onmessage = e => { if (typeof e.data === 'string') { if (e.data !== 'k') { const m = JSON.parse(e.data); o.M.push(m); if (m.t === 'hg') o.id = m.id } } else o.S.push(new Uint8Array(e.data)) }; ws.onclose = e => { o.kod = e.code }; o.hazir = new Promise(r => { const z = setInterval(() => { if (o.id) { clearInterval(z); r() } }, 10) }); return o }
const A = bag('A', 'KODLU1'), B = bag('B', 'KODLU1'), C = bag('C', 'KODLU2'), D = bag('D', 'ACIK1'), E = bag('E', 'ACIK1'), F = bag('F', ''), G = bag('G', '');
await Promise.all([A, B, C, D, E, F, G].map(o => o.hazir));
const par = (n, k = 0) => { const u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = (i * 7 + k) & 255; return u };
A.ws.send(par(646)); await uyu(120);
bak('ses odadakine ulaşır', B.S.length === 1 && B.S[0].length === 650, B.S.map(x => x.length).join());
bak('gönderenin numarası başta, içerik aynı', B.S.length && new DataView(B.S[0].buffer).getUint32(0) === A.id && B.S[0].slice(4).every((v, i) => v === (i * 7 & 255)));
bak('gönderen kendi sesini almaz', A.S.length === 0);
bak('başka odaya gitmez', !C.S.length && !D.S.length && !E.S.length && !F.S.length);
D.ws.send(par(646)); F.ws.send(par(646)); await uyu(120);
bak('açık sunucuda ses aktarılmaz', E.S.length === 0 && B.S.length === 1);
bak('kodsuz şehir odasında ses aktarılmaz', G.S.length === 0);
A.ws.send(par(901)); A.ws.send(par(7)); A.ws.send(par(0)); await uyu(120);
bak('çok büyük ve çok küçük parça geçmez', B.S.length === 1, B.S.length);
A.ws.send(JSON.stringify({ t: 'p', v: { d: 's' } })); await uyu(80); bak('konum iletisi hâlâ çalışır', B.M.some(m => m.t === 'p' && m.id === A.id));
B.S.length = 0; for (let i = 0; i < 60; i++) A.ws.send(par(646, i)); await uyu(250); bak('patlama sınırı', B.S.length >= 14 && B.S.length <= 18, B.S.length);
await uyu(1200); B.S.length = 0; const t0 = Date.now(); for (let i = 0; i < 20; i++) { A.ws.send(par(646, i)); await uyu(160) } bak('olağan konuşma eksiksiz geçer', B.S.length === 20, B.S.length + ' parça / ' + (Date.now() - t0) + ' ms');
bak('bağlantılar açık', A.kod === 0 && B.kod === 0);
console.log('SONUÇ iyi', iyi, 'kötü', kotu); process.exit(kotu ? 1 : 0);
