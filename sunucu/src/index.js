// Ultimate City Bus Tycoon 3D: ortak şehir sunucusu
// Cloudflare Worker + tek bir Durable Object. Oyuncuların konumu yalnızca bellekte durur,
// bağlantı kapanınca silinir. Kalıcı tutulanlar: davet kodları, kilit ayarı, şikâyetler, yasaklar;
// ayrıca D1'de hata ve hız kayıtları (45 gün) ile oyuncuların yazdığı bildirimler (180 gün).
import { DurableObject } from 'cloudflare:workers';
import { GIZLILIK } from './gizlilik.js';
import { hafta } from './hafta.js';

const SURUM = 1;
const UYGULAMA = 'appassets.androidplatform.net';
const ODA_KISI = 16;   // bir odada en çok oyuncu
const TOPLAM = 400;    // sunucuda en çok bağlantı
const IP_BAG = 40;     // aynı ağdan en çok bağlantı (mobil hatlar adres paylaşır)
const CIHAZ_BAG = 2;   // aynı cihazdan en çok bağlantı
const BOY_ILETI = 2400, BOY_S = 1500, BOY_P = 420, BOY_E = 160;
const HIZ = 12, KOVA = 30; // saniyede ileti ve patlama payı
// oda telsizi: bir ses parçasının en çok baytı, saniyedeki parça, patlama payı, bir dakikada en çok konuşma saniyesi
const SES_BOY = 900, SES_HIZ = 9, SES_KOVA = 16, SES_SN = 56;
const ozelOda = o => o.startsWith('o:') && !o.startsWith('o:ACIK');
const HARF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

const metin = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>"'`\\]/g, '').trim().slice(0, n);
const onalti = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const ozet = async s => onalti(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const rastgele = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return a };
const temizD = d => { d = String(d || ''); return /^[A-Za-z0-9_-]{16,64}$/.test(d) ? d : '' };
const temizKim = k => String(k || '').toLowerCase().replace(/[^a-f0-9]/g, '').slice(0, 14);
const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
// Türkçe harfler kaçışlı yazılır: bağlantı eki 2048 baytla sınırlı ve tek baytlık metin daha az yer tutar
const duzJson = v => { const s = JSON.stringify(v); return typeof s === 'string' ? s.replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')) : s };
const yanit = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

// Hangi sayfalar bağlanabilir: sunucunun kendisi, aynı hesabın workers.dev adresleri, IZINLI listesi
export function kaynak(req, u, env) {
  const o = req.headers.get('Origin');
  if (!o) return { ok: false, o: '' };
  let h = '';
  try { h = new URL(o).host.toLowerCase() } catch (e) { return { ok: false, o: '' } }
  const ben = u.host.toLowerCase();
  let ok = h === ben || h === UYGULAMA; // mağaza uygulaması oyunu kendi içinden bu adresle açar
  if (!ok) { const m = /^[^.]+(\.[a-z0-9-]+\.workers\.dev)$/.exec(ben); if (m && h.endsWith(m[1])) ok = true }
  if (!ok && env && env.IZINLI) ok = String(env.IZINLI).split(',').map(x => x.trim().toLowerCase()).filter(Boolean).some(x => x === '*' || x === h || x === o.toLowerCase() || (x.startsWith('*.') && h.endsWith(x.slice(1))));
  return { ok, o };
}
const basliklar = k => k.ok ? { 'access-control-allow-origin': k.o, 'vary': 'Origin', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } : {};

// ---- günlük: oyunun kendiliğinden yolladığı hata ve hız kayıtları ile oyuncunun yazdığı bildirimler (D1) ----
// Kişi bilgisi tutulmaz: ağ adresi, ad ya da cihaz kimliği yazılmaz. "o" yalnızca o açılışa ait rastgele bir sayıdır.
const GN = { say: new Map(), t: 0 };
function gnPay(ip, tur, adet, sn) { const n = Date.now(), k = tur + '|' + ip; if (GN.say.size > 4000) GN.say.clear(); let e = GN.say.get(k); if (!e || e[1] < n) { e = [0, n + sn * 1000]; GN.say.set(k, e) } return ++e[0] <= adet }
const yazi = (s, n) => String(s ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, n);
const sayi = (v, a, b) => { v = Number(v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : null };
async function gunluk(req, env, yol) {
  if (!env.GUNLUK) return yanit({ hata: 'kapali' }, 503);
  const ip = req.headers.get('CF-Connecting-IP') || '', u = String(req.cf && req.cf.country || '').slice(0, 2), t = Date.now();
  const ham = await req.text();
  let g = null;
  if (yol === '/bildir') {
    if (ham.length > 260000) return yanit({ hata: 'buyuk' }, 413);
    if (!gnPay(ip, 'b', 8, 3600)) return yanit({ hata: 'cok' }, 429);
    try { g = JSON.parse(ham) } catch (e) {}
    if (!g || typeof g !== 'object') return yanit({ hata: 'bicim' }, 400);
    const y = yazi(g.y, 700), r = /^[A-Za-z0-9+/=]{100,240000}$/.test(g.r || '') ? g.r : '';
    if (!y && !r) return yanit({ hata: 'bos' }, 400);
    await env.GUNLUK.prepare('INSERT INTO bildirim(t,s,k,o,y,g,r,u) VALUES(?,?,?,?,?,?,?,?)').bind(t, sayi(g.s, 0, 99999), yazi(g.k, 24), yazi(g.o, 16), y, yazi(g.g, 1800), r, u).run();
    return yanit({ ok: 1 });
  }
  if (ham.length > 9000) return yanit({ hata: 'buyuk' }, 413);
  if (!gnPay(ip, 'g', 120, 3600)) return yanit({ hata: 'cok' }, 429);
  try { g = JSON.parse(ham) } catch (e) {}
  const L = g && Array.isArray(g.l) ? g.l.slice(0, 12) : null;
  if (!L || !L.length) return yanit({ hata: 'bicim' }, 400);
  const P = env.GUNLUK.prepare('INSERT INTO kayit(t,s,k,o,c,p,g,r,f,f1,b,y,m,w,u) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
  const is = L.filter(q => q && typeof q === 'object').map(q => P.bind(t, sayi(g.s, 0, 99999), yazi(q.k, 12), yazi(g.o, 16), yazi(g.c, 60), yazi(g.p, 40), yazi(g.g, 70), yazi(q.r, 40), sayi(q.f, 0, 500), sayi(q.f1, 0, 60000), sayi(q.b, 0, 65536), yazi(q.y, 40), yazi(q.m, 400), yazi(g.w, 24), u));
  if (!is.length) return yanit({ hata: 'bicim' }, 400);
  if (t - GN.t > 6 * 3600e3) { GN.t = t; is.push(env.GUNLUK.prepare('DELETE FROM kayit WHERE t<?').bind(t - 45 * 86400e3), env.GUNLUK.prepare('DELETE FROM bildirim WHERE t<?').bind(t - 180 * 86400e3)) }
  await env.GUNLUK.batch(is);
  return yanit({ ok: 1 });
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url), k = kaynak(req, u, env), yol = u.pathname;
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: basliklar(k) });
    if (yol === '/') return new Response('Ultimate City Bus Tycoon 3D ortak sunucu ' + SURUM + '\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    if (yol === '/favicon.ico') return new Response(null, { status: 204 });
    // gizlilik politikası: mağazaların istediği, herkese açık ve değiştirilemeyen sayfa
    if (yol === '/gizlilik' || yol === '/gizlilik/' || yol === '/privacy') return req.method === 'GET' || req.method === 'HEAD' ? new Response(req.method === 'HEAD' ? null : GIZLILIK, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=600', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" } }) : yanit({ hata: 'yol' }, 405);
    if (!k.ok && !((yol === '/durum' || yol === '/odalar') && req.method === 'GET')) return yanit({ hata: 'kaynak' }, 403);
    if (yol === '/gunluk' || yol === '/bildir') {
      let y;
      if (req.method !== 'POST') y = yanit({ hata: 'yol' }, 404); else try { y = await gunluk(req, env, yol) } catch (e) { y = yanit({ hata: 'sunucu' }, 500) }
      const h = new Headers(y.headers); for (const [a, b] of Object.entries(basliklar(k))) h.set(a, b);
      return new Response(y.body, { status: y.status, headers: h });
    }
    if (yol === '/hafta') {
      let y;
      if (req.method !== 'POST') y = yanit({ hata: 'yol' }, 404);
      else if (!gnPay(req.headers.get('CF-Connecting-IP') || '', 'h', 400, 3600)) y = yanit({ hata: 'cok' }, 429);
      else try { const ham = await req.text(); let g = null; if (ham.length < 1500) try { g = JSON.parse(ham) } catch (e) {} const [o, st] = g && typeof g === 'object' ? await hafta(g, env) : [{ hata: 'bicim' }, 400]; y = yanit(o, st) } catch (e) { y = yanit({ hata: 'sunucu' }, 500) }
      const h = new Headers(y.headers); for (const [a, b] of Object.entries(basliklar(k))) h.set(a, b);
      return new Response(y.body, { status: y.status, headers: h });
    }
    const r = new Request(req);
    r.headers.set('x-ip', req.headers.get('CF-Connecting-IP') || '');
    let y;
    try { y = await env.DUNYA.get(env.DUNYA.idFromName('ana'), { locationHint: 'eeur' }).fetch(r) } catch (e) { return new Response(JSON.stringify({ hata: 'mesgul' }), { status: 503, headers: { 'content-type': 'application/json; charset=utf-8', ...basliklar(k) } }) }
    if (y.status === 101) return y;
    const h = new Headers(y.headers);
    for (const [a, b] of Object.entries(basliklar(k))) h.set(a, b);
    return new Response(y.body, { status: y.status, headers: h });
  }
};

export class Dunya extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.state = ctx; this.env = env;
    this.ekler = new WeakMap(); this.sonP = new WeakMap(); this.sonS = new WeakMap(); this.kova = new WeakMap(); this.sesK = new WeakMap();
    this.sayac = new Map(); this.kilit = undefined; this.tuz = '';
    try { ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('k', 'k')) } catch (e) {}
  }
  get depo() { return this.state.storage }
  async tuzAl() { if (!this.tuz) { let t = await this.depo.get('tuz'); if (!t) { t = onalti(rastgele(16)); await this.depo.put('tuz', t) } this.tuz = t } return this.tuz }
  async kimOf(d) { return (await ozet(d + '|' + await this.tuzAl())).slice(0, 14) }
  async kilitli() { if (this.kilit === undefined) this.kilit = (await this.depo.get('kilit')) ? 1 : 0; return this.kilit }
  async yasakli(kim) { const y = await this.depo.get('yasak:' + kim); if (!y) return false; if (y.b < Date.now()) { await this.depo.delete('yasak:' + kim); return false } return true }
  dene(ip, tur, adet, sn) { const k = tur + '|' + ip, n = Date.now(); if (this.sayac.size > 5000) this.sayac.clear(); let e = this.sayac.get(k); if (!e || e[1] < n) { e = [0, n + sn * 1000]; this.sayac.set(k, e) } e[0]++; return e[0] <= adet }
  ek(ws) { let a = this.ekler.get(ws); if (!a) { try { a = ws.deserializeAttachment() } catch (e) {} if (a) this.ekler.set(ws, a) } return a }
  yay(oda, haric, ileti) { for (const w of this.state.getWebSockets(oda)) if (w !== haric) { try { w.send(ileti) } catch (e) {} } }
  cikti(ws) { const a = this.ek(ws); if (!a || a.cik) return; a.cik = 1; this.yay(a.oda, ws, '{"t":"c","id":' + a.id + '}') }
  kapat(kimler, kod, neden) { for (const w of this.state.getWebSockets()) { const a = this.ek(w); if (a && kimler.includes(a.kim)) { this.cikti(w); try { w.close(kod, neden) } catch (e) {} } } }

  async fetch(req) {
    const u = new URL(req.url), yol = u.pathname, ip = req.headers.get('x-ip') || '';
    try {
      if (yol === '/ws') return await this.baglan(req, u, ip);
      if (yol === '/durum') return yanit(await this.durum(u));
      if (yol === '/odalar') return yanit(this.odalar());
      if (req.method !== 'POST') return yanit({ hata: 'yol' }, 404);
      let g = null;
      try { g = JSON.parse((await req.text()).slice(0, 4000)) } catch (e) {}
      if (!g || typeof g !== 'object') return yanit({ hata: 'bicim' }, 400);
      if (yol === '/giris') return yanit(await this.giris(g));
      if (yol === '/davet') return yanit(await this.davet(g, ip));
      if (yol === '/sikayet') return yanit(await this.sikayet(g, ip));
      if (yol === '/sahip') return yanit(await this.sahipGir(g, ip));
      if (yol.startsWith('/sahip/')) return yanit(await this.sahipIs(yol.slice(7), g));
      return yanit({ hata: 'yol' }, 404);
    } catch (e) { return yanit({ hata: 'sunucu' }, 500) }
  }

  // açık sunucuların doluluğu; özel odaların kodu hiçbir zaman dışarı verilmez
  odalar() {
    const n = {};
    for (const w of this.state.getWebSockets()) { const a = this.ek(w); if (a && !a.cik && a.oda.startsWith('o:ACIK')) { const k = a.oda.slice(2); n[k] = (n[k] || 0) + 1 } }
    return { ok: 1, kisi: ODA_KISI, n };
  }
  async durum(u) {
    const c = (u.searchParams.get('c') || '').replace(/[^a-z0-9]/gi, '').slice(0, 8).toLowerCase(), H = this.state.getWebSockets();
    let s = 0;
    if (c) for (const w of H) { const a = this.ek(w); if (a && a.oda.startsWith(c + '#')) s++ }
    return { ok: 1, v: SURUM, n: H.length, s, kilit: await this.kilitli() };
  }

  // ---- kapı: kilit açıkken yalnızca davetli cihazlar girer ----
  async giris(g) {
    const d = temizD(g.d); if (!d) return { hata: 'eksik' };
    const kim = await this.kimOf(d), kilit = await this.kilitli(), yasak = await this.yasakli(kim);
    const izin = !yasak && (!kilit || !!(await this.depo.get('izin:' + kim)));
    return { ok: 1, v: SURUM, kilit, izin: izin ? 1 : 0, yasak: yasak ? 1 : 0, kim, n: this.state.getWebSockets().length };
  }
  async davet(g, ip) {
    const d = temizD(g.d); if (!d) return { hata: 'eksik' };
    if (!this.dene(ip, 'dv', 8, 600)) return { hata: 'cok' };
    const kod = String(g.kod || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8), kim = await this.kimOf(d);
    const e = kod.length >= 4 ? await this.depo.get('kod:' + kod) : null;
    if (!e) return { hata: 'yok' };
    if (!e.a.includes(kim)) { if (e.a.length >= e.adet) return { hata: 'dolu' }; e.a.push(kim); await this.depo.put('kod:' + kod, e) }
    await this.depo.put('izin:' + kim, { kod, t: Date.now() });
    return { ok: 1, izin: 1 };
  }
  async sikayet(g, ip) {
    const d = temizD(g.d), kim = temizKim(g.kim); if (!d || kim.length < 8) return { hata: 'eksik' };
    if (!this.dene(ip, 'sk', 6, 3600)) return { hata: 'cok' };
    const L = (await this.depo.get('sikayet')) || [];
    L.unshift({ t: Date.now(), kim, ad: metin(g.ad, 20), neden: metin(g.neden, 40), kimden: await this.kimOf(d) });
    if (L.length > 100) L.length = 100;
    await this.depo.put('sikayet', L);
    return { ok: 1 };
  }

  // ---- sahip: şifre Cloudflare'daki SAHIP gizli değişkenidir ----
  async sahipOzet() { return (await ozet('a|' + this.env.SAHIP)).slice(0, 20) }
  async sahipGir(g, ip) {
    const s = this.env && this.env.SAHIP; if (!s || String(s).length < 6) return { hata: 'kapali' };
    if (!this.dene(ip, 'sh', 6, 600)) return { hata: 'cok' };
    if ((await ozet('a|' + String(g.sifre || ''))) !== (await ozet('a|' + s))) return { hata: 'yanlis' };
    const j = onalti(rastgele(24)), L = (await this.depo.get('sahipler')) || [];
    L.push({ j: await ozet(j), p: await this.sahipOzet(), t: Date.now() });
    while (L.length > 6) L.shift();
    await this.depo.put('sahipler', L);
    const d = temizD(g.d); if (d) await this.depo.put('izin:' + await this.kimOf(d), { kod: 'SAHIP', t: Date.now() });
    return { ok: 1, jeton: j };
  }
  async sahipMi(j) {
    if (!j || !this.env || !this.env.SAHIP) return false;
    const L = (await this.depo.get('sahipler')) || [], h = await ozet(String(j)), p = await this.sahipOzet();
    return L.some(x => x.j === h && x.p === p);
  }
  async sahipIs(is, g) {
    if (!(await this.sahipMi(g.jeton))) return { hata: 'yetki' };
    if (is === 'kod') {
      const M = await this.depo.list({ prefix: 'kod:' }); if (M.size >= 300) return { hata: 'cok' };
      let kod = '';
      for (let i = 0; i < 20; i++) { kod = [...rastgele(6)].map(x => HARF[x % HARF.length]).join(''); if (!M.has('kod:' + kod)) break }
      await this.depo.put('kod:' + kod, { t: Date.now(), not: metin(g.not, 24), adet: sinir((g.adet | 0) || 2, 1, 5), a: [] });
      return { ok: 1, kod };
    }
    if (is === 'liste') {
      const M = await this.depo.list({ prefix: 'kod:' }), Y = await this.depo.list({ prefix: 'yasak:' }), odalar = {};
      for (const w of this.state.getWebSockets()) { const a = this.ek(w); if (a) odalar[a.oda] = (odalar[a.oda] || 0) + 1 }
      return { ok: 1, kilit: await this.kilitli(), n: this.state.getWebSockets().length, odalar,
        kodlar: [...M].map(([k, v]) => ({ kod: k.slice(4), not: v.not, adet: v.adet, kul: v.a.length, t: v.t })).sort((a, b) => b.t - a.t),
        sikayet: (await this.depo.get('sikayet')) || [], yasak: [...Y].map(([k, v]) => ({ kim: k.slice(6), b: v.b, ad: v.ad })) };
    }
    if (is === 'kilit') { this.kilit = g.kilit ? 1 : 0; await this.depo.put('kilit', this.kilit); return { ok: 1, kilit: this.kilit } }
    if (is === 'sil') {
      const kod = String(g.kod || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8), e = await this.depo.get('kod:' + kod);
      if (e) { for (const k of e.a) await this.depo.delete('izin:' + k); await this.depo.delete('kod:' + kod); if (await this.kilitli()) this.kapat(e.a, 4003, 'kilit') }
      return { ok: 1 };
    }
    if (is === 'yasak') {
      const kim = temizKim(g.kim), gun = sinir(+g.gun || 0, 0, 365); if (kim.length < 8) return { hata: 'eksik' };
      if (gun > 0) { await this.depo.put('yasak:' + kim, { b: Date.now() + gun * 864e5, ad: metin(g.ad, 20) }); this.kapat([kim], 4002, 'yasak') } else await this.depo.delete('yasak:' + kim);
      return { ok: 1 };
    }
    if (is === 'temizle') { await this.depo.delete('sikayet'); return { ok: 1 } }
    return { hata: 'yol' };
  }

  // ---- canlı bağlantı ----
  async baglan(req, u, ip) {
    if ((req.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return yanit({ hata: 'ws' }, 426);
    const d = temizD(u.searchParams.get('d')), c = (u.searchParams.get('c') || '').replace(/[^a-z0-9]/gi, '').slice(0, 8).toLowerCase(), o = (u.searchParams.get('o') || '').replace(/[^a-z0-9]/gi, '').slice(0, 8).toUpperCase();
    const cift = new WebSocketPair(), [istemci, sunucu] = Object.values(cift);
    const ret = neden => { try { sunucu.accept(); sunucu.send('{"t":"ret","neden":"' + neden + '"}'); sunucu.close(4000, neden) } catch (e) {} return new Response(null, { status: 101, webSocket: istemci }) };
    if (!d || !c) return ret('eksik');
    const kim = await this.kimOf(d), ipO = ip ? (await ozet(ip + '|' + this.tuz)).slice(0, 10) : '';
    if (await this.yasakli(kim)) return ret('yasak');
    if (await this.kilitli() && !(await this.depo.get('izin:' + kim))) return ret('kilit');
    const hepsi = this.state.getWebSockets(), odalar = new Map(), idler = new Set(), eski = [];
    let ipN = 0;
    for (const w of hepsi) { const a = this.ek(w); if (!a) continue; idler.add(a.id); if (ipO && a.ip === ipO) ipN++; if (a.kim === kim) eski.push(w); else odalar.set(a.oda, (odalar.get(a.oda) || 0) + 1) }
    if (hepsi.length >= TOPLAM) return ret('dolu');
    if (ipN >= IP_BAG) return ret('cok');
    // aynı cihaz yeniden bağlanıyorsa eski bağlantısı kapanır (yarım kalmış bağlantı birikmesin)
    while (eski.length >= CIHAZ_BAG) { const w = eski.shift(); this.cikti(w); try { w.close(4001, 'yeni') } catch (e) {} }
    for (const w of eski) { const a = this.ek(w); odalar.set(a.oda, (odalar.get(a.oda) || 0) + 1) }
    let oda = '';
    if (o) { oda = 'o:' + o; if ((odalar.get(oda) || 0) >= ODA_KISI) return ret('odadolu') }
    else {
      let en = -1;
      for (const [k, n] of odalar) if (k.startsWith(c + '#') && n < ODA_KISI && n > en) { en = n; oda = k }
      if (!oda) { let i = 1; while (odalar.has(c + '#' + i)) i++; oda = c + '#' + i }
    }
    let id;
    do { id = 1 + rastgele(4).reduce((a, b) => a * 256 + b, 0) % 2000000000 } while (idler.has(id));
    this.state.acceptWebSocket(sunucu, [oda]);
    const ek = { id, oda, kim, ip: ipO, s: '' };
    sunucu.serializeAttachment(ek); this.ekler.set(sunucu, ek);
    const L = [];
    for (const w of this.state.getWebSockets(oda)) {
      if (w === sunucu) continue;
      const a = this.ek(w); if (!a || a.cik) continue;
      const s = this.sonS.get(w) || a.s;
      if (!s) { try { w.send('{"t":"sor"}') } catch (e) {} }
      L.push('{"id":' + a.id + ',"kim":"' + a.kim + '","s":' + (s || 'null') + ',"p":' + (this.sonP.get(w) || 'null') + '}');
    }
    sunucu.send('{"t":"hg","v":' + SURUM + ',"id":' + id + ',"kim":"' + kim + '","oda":"' + oda + '","kisi":' + ODA_KISI + ',"L":[' + L.join(',') + ']}');
    this.yay(oda, sunucu, '{"t":"g","id":' + id + ',"kim":"' + kim + '"}');
    return new Response(null, { status: 101, webSocket: istemci });
  }

  // telsiz sesi: yalnız kodlu odada, o an odadakilere aktarılır; hiçbir yere yazılmaz
  sesAl(ws, b) {
    const a = this.ek(ws); if (!a || a.cik || !(b instanceof ArrayBuffer) || b.byteLength < 8 || b.byteLength > SES_BOY || !ozelOda(a.oda)) return;
    const n = Date.now(); let k = this.sesK.get(ws); if (!k) { k = { n: SES_KOVA, t: n, dk: n, say: 0 }; this.sesK.set(ws, k) }
    k.n = Math.min(SES_KOVA, k.n + (n - k.t) / 1000 * SES_HIZ); k.t = n; if (k.n < 1) return; k.n -= 1;
    if (n - k.dk > 60000) { k.dk = n; k.say = 0 } if (++k.say > SES_SN * 6.25) return;
    const c = new Uint8Array(b.byteLength + 4); new DataView(c.buffer).setUint32(0, a.id); c.set(new Uint8Array(b), 4); this.yay(a.oda, ws, c.buffer);
  }
  async webSocketMessage(ws, ileti) {
    if (typeof ileti !== 'string') return this.sesAl(ws, ileti);
    const a = this.ek(ws); if (!a || a.cik) return;
    if (ileti.length > BOY_ILETI) { this.cikti(ws); try { ws.close(1009, 'buyuk') } catch (e) {} return }
    const n = Date.now();
    let k = this.kova.get(ws); if (!k) { k = { n: KOVA, t: n, at: 0 }; this.kova.set(ws, k) }
    k.n = Math.min(KOVA, k.n + (n - k.t) / 1000 * HIZ); k.t = n;
    if (k.n < 1) { if (++k.at > 900) { this.cikti(ws); try { ws.close(1008, 'hizli') } catch (e) {} } return }
    k.n -= 1;
    let m; try { m = JSON.parse(ileti) } catch (e) { return }
    if (!m || typeof m !== 'object' || m.v === undefined || m.v === null) return;
    const v = duzJson(m.v); if (typeof v !== 'string') return;
    if (m.t === 'p') { if (v.length > BOY_P) return; this.sonP.set(ws, v); this.yay(a.oda, ws, '{"t":"p","id":' + a.id + ',"v":' + v + '}') }
    else if (m.t === 's') {
      if (v.length > BOY_S) return;
      this.sonS.set(ws, v); a.s = v;
      try { ws.serializeAttachment(a) } catch (e) { try { ws.serializeAttachment({ ...a, s: '' }) } catch (e2) {} }
      this.yay(a.oda, ws, '{"t":"s","id":' + a.id + ',"v":' + v + '}');
    } else if (m.t === 'e') { if (v.length > BOY_E) return; this.yay(a.oda, ws, '{"t":"e","id":' + a.id + ',"v":' + v + '}') }
  }
  async webSocketClose(ws) { this.cikti(ws); try { ws.close(1000, 'kapandi') } catch (e) {} }
  async webSocketError(ws) { this.cikti(ws) }
}
