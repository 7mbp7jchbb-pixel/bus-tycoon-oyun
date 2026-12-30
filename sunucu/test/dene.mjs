// dene.mjs: sunucunun bütün yollarını yerel sahte ortamda dener
import { baslat, say, kaynak } from './yerel.mjs';
const port = await baslat(0), U = 'http://127.0.0.1:' + port, W = 'ws://127.0.0.1:' + port, KOK = 'http://oyun.test';
let iyi = 0, kotu = 0;
const bak = (ad, ok, ek = '') => { if (ok) iyi++; else kotu++; console.log((ok ? 'ok   ' : 'HATA ') + ad + (ek !== '' ? '  ' + (typeof ek === 'string' ? ek : JSON.stringify(ek)) : '')) };
const uyu = ms => new Promise(o => setTimeout(o, ms));
const cihaz = n => ('cihaz-' + n + '-0123456789abcdef').slice(0, 30);
const post = async (yol, g, ip, kok = KOK) => { const r = await fetch(U + yol, { method: 'POST', headers: { 'content-type': 'text/plain', ...(kok ? { Origin: kok } : {}), ...(ip ? { 'x-sahte-ip': ip } : {}) }, body: JSON.stringify(g) }); return { st: r.status, ...(await r.json().catch(() => ({}))) } };
function bag(c, n, ek = '', ip) {
  const ws = new WebSocket(W + '/ws?c=' + c + '&d=' + cihaz(n) + ek, { headers: { Origin: KOK, ...(ip ? { 'x-sahte-ip': ip } : {}) } });
  const o = { ws, G: [], kod: 0, neden: '', ac: 0, ham: [] };
  ws.onmessage = e => { o.ham.push(e.data); if (e.data !== 'k') o.G.push(JSON.parse(e.data)) };
  ws.onclose = e => { o.kod = e.code; o.neden = e.reason; o.kapali = 1 };
  ws.onerror = () => { o.hata = 1 };
  o.acil = new Promise(r => { ws.onopen = () => { o.ac = 1; r() }; setTimeout(r, 1500) });
  o.bekle = async (f, ms = 1200) => { const t = Date.now(); for (;;) { const m = o.G.find(f); if (m) return m; if (Date.now() - t > ms) return null; await uyu(15) } };
  o.yaz = (t, v) => ws.send(JSON.stringify({ t, v }));
  o.kapat = () => { try { ws.close() } catch (e) {} };
  return o;
}
// ---- 1. hangi sayfalar bağlanabilir ----
const kk = (ben, kok, env) => kaynak({ headers: { get: k => k === 'Origin' ? kok : null } }, new URL('https://' + ben + '/ws'), env || {}).ok;
bak('kaynak: başlık yok', kk('ucbt-ortak.abc.workers.dev', null) === false);
bak('kaynak: aynı hesap', kk('ucbt-ortak.abc.workers.dev', 'https://silent-mouse-1dbd.abc.workers.dev') === true);
bak('kaynak: başka hesap', kk('ucbt-ortak.abc.workers.dev', 'https://kotu.baska.workers.dev') === false);
bak('kaynak: sahte son ek', kk('ucbt-ortak.abc.workers.dev', 'https://abc.workers.dev.kotu.com') === false);
bak('kaynak: nokta olmadan', kk('ucbt-ortak.abc.workers.dev', 'https://xabc.workers.dev') === false);
bak('kaynak: null', kk('ucbt-ortak.abc.workers.dev', 'null') === false);
bak('kaynak: kendisi', kk('ortak.oyun.com', 'https://ortak.oyun.com') === true);
bak('kaynak: IZINLI tam', kk('ortak.oyun.com', 'https://oyun.com', { IZINLI: 'oyun.com, *.ornek.org' }) === true);
bak('kaynak: IZINLI yıldız', kk('ortak.oyun.com', 'https://a.ornek.org', { IZINLI: 'oyun.com, *.ornek.org' }) === true);
bak('kaynak: IZINLI dışı', kk('ortak.oyun.com', 'https://ornek.org.kotu.com', { IZINLI: 'oyun.com, *.ornek.org' }) === false);
// ---- 2. HTTP ----
{ const r = await fetch(U + '/durum'); const j = await r.json(); bak('durum (kaynaksız GET)', r.status === 200 && j.ok === 1 && j.n === 0 && j.kilit === 0, j) }
{ const r = await fetch(U + '/'); bak('kök sayfa', r.status === 200 && (await r.text()).includes('ortak sunucu')) }
// yerel denemede IZINLI='*' olduğu için kaynak denetimi ayrıca sınandı (yukarıda); burada biçim denetimi
{ const j = await post('/giris', { d: 'kisa' }); bak('giris: eksik cihaz', j.hata === 'eksik', j) }
{ const j = await post('/giris', { d: cihaz('g1') }); bak('giris: kilit kapalı', j.ok === 1 && j.kilit === 0 && j.izin === 1 && /^[a-f0-9]{14}$/.test(j.kim), j) }
{ const r = await fetch(U + '/giris', { method: 'POST', headers: { Origin: KOK }, body: 'bozuk{' }); bak('giris: bozuk gövde', r.status === 400) }
{ const r = await fetch(U + '/yok', { method: 'POST', headers: { Origin: KOK }, body: '{}' }); bak('bilinmeyen yol', r.status === 404) }
{ const r = await fetch(U + '/giris', { method: 'OPTIONS', headers: { Origin: KOK } }); bak('ön istek', r.status === 204 && r.headers.get('access-control-allow-origin') === KOK) }
// ---- 3. iki oyuncu aynı şehirde ----
const A = bag('mer', 'A'); await A.acil;
const hgA = await A.bekle(m => m.t === 'hg'); bak('A hoş geldin', !!hgA && hgA.L.length === 0 && hgA.oda === 'mer#1' && hgA.kisi === 16, hgA);
A.yaz('s', { ad: 'Şehir Ulaşım', c: 'mer', m: 'b9' }); A.yaz('p', { d: 's', q: [1, 2, 3] }); await uyu(60);
const B = bag('mer', 'B'); await B.acil;
const hgB = await B.bekle(m => m.t === 'hg'); bak('B odadakileri görür', !!hgB && hgB.L.length === 1 && hgB.L[0].id === hgA.id && hgB.L[0].s.ad === 'Şehir Ulaşım' && hgB.L[0].p.q[2] === 3 && hgB.oda === 'mer#1', hgB);
bak('A yeni geleni duyar', !!(await A.bekle(m => m.t === 'g' && m.id === hgB.id && m.kim === hgB.kim)));
B.yaz('p', { d: 's', q: [9, 8, 7] }); const pA = await A.bekle(m => m.t === 'p' && m.id === hgB.id); bak('konum iletilir', !!pA && pA.v.q[0] === 9, pA);
bak('gönderen kendi iletisini almaz', !B.G.some(m => m.t === 'p' && m.id === hgB.id));
B.yaz('s', { ad: 'İkinci Kaptan' }); const sA = await A.bekle(m => m.t === 's' && m.id === hgB.id); bak('görünüm iletilir (Türkçe harf)', !!sA && sA.v.ad === 'İkinci Kaptan', sA);
A.yaz('e', { k: 1 }); bak('olay iletilir', !!(await B.bekle(m => m.t === 'e' && m.id === hgA.id && m.v.k === 1)));
// ---- 4. başka şehir ----
const C = bag('ank', 'C'); await C.acil; const hgC = await C.bekle(m => m.t === 'hg');
bak('başka şehir ayrı oda', !!hgC && hgC.oda === 'ank#1' && hgC.L.length === 0); await uyu(80);
bak('başka şehirdeki duyulmaz', !A.G.some(m => m.id === hgC.id));
{ const j = await (await fetch(U + '/durum?c=mer')).json(); bak('durum sayıları', j.n === 3 && j.s === 2, j) }
// ---- 5. ayrılma ----
B.kapat(); bak('ayrılan duyulur', !!(await A.bekle(m => m.t === 'c' && m.id === hgB.id)));
// ---- 6. otomatik yanıt (uyku bozulmaz) ----
{ const o0 = say.oto, i0 = say.ileti; A.ws.send('k'); await uyu(80); bak('k yanıtı sunucuyu uyandırmaz', A.ham.includes('k') && say.oto === o0 + 1 && say.ileti === i0) }
// ---- 7. sınırlar ----
{ const i0 = C.G.length; const D = bag('ank', 'D'); await D.acil; await D.bekle(m => m.t === 'hg'); const idD = D.G[0].id;
  D.yaz('p', { x: 'a'.repeat(500) }); await uyu(80); bak('büyük konum iletilmez', !C.G.some(m => m.t === 'p' && m.id === idD));
  D.yaz('s', { x: 'b'.repeat(1600) }); await uyu(80); bak('büyük görünüm iletilmez', !C.G.some(m => m.t === 's' && m.id === idD));
  D.ws.send('bozuk'); D.ws.send('{"t":"p"}'); D.ws.send('[1,2]'); D.ws.send('{"t":"x","v":1}'); await uyu(60); bak('bozuk iletiler yok sayılır', C.G.filter(m => m.id === idD && m.t !== 'g').length === 0);
  for (let i = 0; i < 120; i++) D.yaz('p', { i }); await uyu(250); const n = C.G.filter(m => m.t === 'p' && m.id === idD).length; bak('hız sınırı (bozuk iletiler de paydan düşer)', n >= 20 && n <= 36, n);
  await uyu(600); D.yaz('p', { son: 1 }); bak('hız sınırı sonra açılır', !!(await C.bekle(m => m.t === 'p' && m.id === idD && m.v.son === 1)));
  D.ws.send(JSON.stringify({ t: 'p', v: 'c'.repeat(2500) })); await uyu(200); bak('çok büyük ileti bağlantıyı kapatır', D.kapali === 1 && D.kod === 1009, [D.kod, D.neden]);
  bak('kapatılan duyulur', !!(await C.bekle(m => m.t === 'c' && m.id === idD))) }
// ---- 8. oda dolunca ikinci oda ----
{ const L = []; for (let i = 0; i < 17; i++) { const o = bag('izm', 'i' + i); await o.acil; await o.bekle(m => m.t === 'hg'); L.push(o) }
  const od = L.map(o => o.G[0].oda); bak('16 kişi tek oda, 17. yeni oda', od.slice(0, 16).every(x => x === 'izm#1') && od[16] === 'izm#2', od.join(' '));
  bak('16. oyuncu 15 kişiyi görür', L[15].G[0].L.length === 15);
  L[3].kapat(); await uyu(120); const y = bag('izm', 'iy'); await y.acil; await y.bekle(m => m.t === 'hg'); bak('boşalan yere yeni gelen', y.G[0].oda === 'izm#1' && y.G[0].L.length === 15, y.G[0].oda);
  for (const o of [...L, y]) o.kapat(); await uyu(200) }
// ---- 9. özel oda ----
{ const x = bag('mer', 'o1', '&o=dost42'), y = bag('ank', 'o2', '&o=DOST42'); await x.acil; await y.acil; const hx = await x.bekle(m => m.t === 'hg'), hy = await y.bekle(m => m.t === 'hg');
  bak('özel oda şehirden bağımsız', !!hx && !!hy && hx.oda === 'o:DOST42' && hy.oda === 'o:DOST42' && (hx.L.length + hy.L.length) === 1, [hx && hx.oda, hy && hy.oda]); x.kapat(); y.kapat() }
// ---- 10. aynı cihaz yeniden bağlanınca eskisi kapanır ----
{ const a = bag('trb', 'ayni'); await a.acil; await a.bekle(m => m.t === 'hg'); const b = bag('trb', 'ayni'); await b.acil; await b.bekle(m => m.t === 'hg'); const c = bag('trb', 'ayni'); await c.acil; const hc = await c.bekle(m => m.t === 'hg'); await uyu(150);
  bak('üçüncü bağlantıda ilki kapanır', a.kapali === 1 && a.kod === 4001 && !b.kapali && !!hc, [a.kod, b.kapali, c.kapali]); b.kapat(); c.kapat() }
// ---- 11. eksik bilgi ----
{ const x = new WebSocket(W + '/ws?c=mer&d=kisa', { headers: { Origin: KOK } }); const G = []; let kod = 0; x.onmessage = e => G.push(e.data); x.onclose = e => kod = e.code; await uyu(300); bak('eksik cihazla ret', G.some(m => m.includes('"ret"') && m.includes('eksik')) && kod === 4000, [G, kod]) }
// ---- 12. uyku: bellekteki bilgiler gidince ----
{ await fetch(U + '/__uyut'); const E = bag('mer', 'E'); await E.acil; const h = await E.bekle(m => m.t === 'hg');
  bak('uykudan sonra görünüm ekten gelir', !!h && h.L.length === 1 && h.L[0].id === hgA.id && h.L[0].s && h.L[0].s.ad === 'Şehir Ulaşım' && h.L[0].p === null, h);
  A.yaz('p', { d: 's', q: [5, 5, 5] }); bak('uykudan sonra iletim sürer', !!(await E.bekle(m => m.t === 'p' && m.id === hgA.id && m.v.q[0] === 5)));
  // görünümünü hiç yollamamış biri varsa yeni gelen için ondan istenir
  const F = bag('mer', 'F'); await F.acil; await F.bekle(m => m.t === 'hg'); bak('görünümü olmayandan istenir', !!(await E.bekle(m => m.t === 'sor'))); E.kapat(); F.kapat() }
// ---- 13. sahip, kilit, davet kodu ----
{ let j = await post('/sahip', { sifre: 'yanlis-sifre', d: cihaz('sahip') }, '9.9.9.1'); bak('sahip: yanlış şifre', j.hata === 'yanlis', j);
  j = await post('/sahip', { sifre: 'deneme-sifresi', d: cihaz('sahip') }, '9.9.9.1'); const jt = j.jeton; bak('sahip: doğru şifre', j.ok === 1 && /^[a-f0-9]{48}$/.test(jt || ''), j.ok);
  j = await post('/sahip/liste', { jeton: 'uydurma' }); bak('sahip: yetkisiz', j.hata === 'yetki', j);
  j = await post('/sahip/kod', { jeton: jt, not: 'Ali', adet: 2 }); const kod = j.kod; bak('kod üretildi', j.ok === 1 && /^[A-HJ-NP-Z2-9]{6}$/.test(kod || ''), kod);
  j = await post('/sahip/kod', { jeton: jt, not: 'Tek', adet: 1 }); const kod1 = j.kod;
  j = await post('/sahip/kilit', { jeton: jt, kilit: 1 }); bak('kilit açıldı', j.ok === 1 && j.kilit === 1, j);
  j = await post('/giris', { d: cihaz('yeni1') }); bak('kilitliyken yeni cihaz izinsiz', j.kilit === 1 && j.izin === 0, j);
  j = await post('/giris', { d: cihaz('sahip') }); bak('sahip cihazı izinli', j.izin === 1, j);
  { const x = bag('mer', 'yeni1'); await x.acil; const r = await x.bekle(m => m.t === 'ret'); await uyu(100); bak('kilitliyken bağlantı reddedilir', !!r && r.neden === 'kilit' && x.kod === 4000, [r, x.kod]) }
  j = await post('/davet', { d: cihaz('yeni1'), kod: 'AAAAAA' }, '9.9.9.2'); bak('davet: olmayan kod', j.hata === 'yok', j);
  j = await post('/davet', { d: cihaz('yeni1'), kod: kod.toLowerCase().slice(0, 3) + ' ' + kod.toLowerCase().slice(3) }, '9.9.9.2'); bak('davet: doğru kod (küçük harf, boşluklu)', j.ok === 1 && j.izin === 1, j);
  j = await post('/davet', { d: cihaz('yeni1'), kod }, '9.9.9.2'); bak('davet: aynı cihaz yeniden', j.ok === 1, j);
  j = await post('/davet', { d: cihaz('yeni2'), kod }, '9.9.9.2'); bak('davet: ikinci telefon (adet 2)', j.ok === 1, j);
  j = await post('/davet', { d: cihaz('yeni3'), kod }, '9.9.9.2'); bak('davet: üçüncü telefon reddedilir', j.hata === 'dolu', j);
  j = await post('/davet', { d: cihaz('yeni4'), kod: kod1 }, '9.9.9.2'); const j2 = await post('/davet', { d: cihaz('yeni5'), kod: kod1 }, '9.9.9.2'); bak('tek telefonluk kod', j.ok === 1 && j2.hata === 'dolu', [j, j2]);
  const y1 = bag('mer', 'yeni1'); await y1.acil; bak('davetli bağlanır', !!(await y1.bekle(m => m.t === 'hg')));
  j = await post('/sahip/liste', { jeton: jt }); bak('liste', j.ok === 1 && j.kilit === 1 && j.kodlar.length === 2 && j.kodlar.find(k => k.kod === kod).kul === 2 && j.kodlar.find(k => k.kod === kod).not === 'Ali' && j.n >= 2, { kodlar: j.kodlar, n: j.n, odalar: j.odalar });
  j = await post('/sahip/sil', { jeton: jt, kod }); await uyu(150); bak('kod silinince bağlantı kesilir', j.ok === 1 && y1.kapali === 1 && y1.kod === 4003, [y1.kod, y1.neden]);
  j = await post('/giris', { d: cihaz('yeni1') }); bak('kod silinince izin kalkar', j.izin === 0, j);
  for (let i = 0; i < 8; i++) j = await post('/davet', { d: cihaz('kaba'), kod: 'ZZZZZ' + i }, '9.9.9.3'); const j9 = await post('/davet', { d: cihaz('kaba'), kod: 'ZZZZZZ' }, '9.9.9.3'); bak('davet: deneme sınırı', j.hata === 'yok' && j9.hata === 'cok', [j, j9]);
  for (let i = 0; i < 6; i++) j = await post('/sahip', { sifre: 'x' + i }, '9.9.9.4'); const s7 = await post('/sahip', { sifre: 'deneme-sifresi' }, '9.9.9.4'); bak('sahip: deneme sınırı', j.hata === 'yanlis' && s7.hata === 'cok', [j, s7]);
  j = await post('/sahip/kilit', { jeton: jt, kilit: 0 }); const g = await post('/giris', { d: cihaz('yeni9') }); bak('kilit kapanınca herkes girer', j.kilit === 0 && g.izin === 1 && g.kilit === 0, g);
  // ---- 14. şikâyet ve yasak ----
  const k1 = bag('pal', 'kotu'); await k1.acil; const hk = await k1.bekle(m => m.t === 'hg');
  j = await post('/sikayet', { d: cihaz('yeni9'), kim: hk.kim, ad: 'Kötü <b>Ad</b>', neden: 'kufur' }, '9.9.9.5'); bak('şikâyet alındı', j.ok === 1, j);
  j = await post('/sahip/liste', { jeton: jt }); bak('şikâyet listede (işaretler temizlenmiş)', j.sikayet.length === 1 && j.sikayet[0].kim === hk.kim && j.sikayet[0].ad === 'Kötü bAd/b' && j.sikayet[0].neden === 'kufur', j.sikayet);
  j = await post('/sahip/yasak', { jeton: jt, kim: hk.kim, gun: 1, ad: 'Kötü' }); await uyu(150); bak('yasaklanan atılır', j.ok === 1 && k1.kapali === 1 && k1.kod === 4002, [k1.kod]);
  { const x = bag('pal', 'kotu'); await x.acil; const r = await x.bekle(m => m.t === 'ret'); bak('yasaklı bağlanamaz', !!r && r.neden === 'yasak', r) }
  j = await post('/giris', { d: cihaz('kotu') }); bak('yasaklıya izin yok', j.yasak === 1 && j.izin === 0, j);
  j = await post('/sahip/liste', { jeton: jt }); bak('yasak listede', j.yasak.length === 1 && j.yasak[0].kim === hk.kim, j.yasak);
  j = await post('/sahip/yasak', { jeton: jt, kim: hk.kim, gun: 0 }); { const x = bag('pal', 'kotu'); await x.acil; bak('yasak kalkınca bağlanır', !!(await x.bekle(m => m.t === 'hg'))); x.kapat() }
  j = await post('/sahip/temizle', { jeton: jt }); j = await post('/sahip/liste', { jeton: jt }); bak('şikâyetler temizlendi', j.sikayet.length === 0) }
// ---- 15. şifre konmamışsa sahip işlemleri kapalı: ayrı süreçte denenir ----
A.kapat(); C.kapat(); await uyu(200);
{ const j = await (await fetch(U + '/__say')).json(); bak('sonunda açık bağlantı kalmadı', j.soket === 0, j.soket); console.log('depo anahtarları:', j.depo.join(' ')) }
console.log(`\n${iyi} tamam, ${kotu} hata`); process.exit(kotu ? 1 : 0);
