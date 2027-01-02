// Haftanın kaptanları: katılmak isteyen oyuncunun seçtiği ad ile o haftaki üç sayısı (D1).
// Cihazın rastgele numarası saklanmaz, geri çevrilemeyen özeti saklanır. Ayrılan oyuncunun satırları silinir; üç haftadan eskiler kendiliğinden silinir.
const KOK = ['orospu', 'orosbu', 'pezevenk', 'kahpe', 'yarrak', 'yarak', 'siktir', 'sikerim', 'sikeyim', 'sikis', 'sikik', 'amcik', 'amina', 'gavat', 'ibne', 'surtuk', 'fuck', 'bitch', 'porn', 'hitler', 'pussy', 'nigg', 'gotver', 'gotos', 'pust'];
const TAM = ['amk', 'amq', 'aq', 'sik', 'got', 'pic', 'sex', 'seks', 'dick', 'shit', 'nazi'];
const duz = s => String(s || '').toLocaleLowerCase('tr').replace(/[ıİi̇]/g, 'i').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/@/g, 'a').replace(/\$/g, 's');
export function adTemiz(s) {
  const a = String(s ?? '').replace(/[<>&"'`\\\u0000-\u001f\u200b-\u200f\u2028-\u202e\u2060-\u206f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18);
  if (a.length < 2 || /https?:|www\.|\.com|\.net|\.org|@|\d[\d\s().-]{6,}\d/i.test(a)) return '';
  const d = duz(a), b = d.replace(/[^a-z]/g, '');
  return KOK.some(k => b.includes(k)) || d.split(/[^a-z]+/).some(t => TAM.includes(t)) ? '' : a;
}
// Türkiye saatiyle pazartesi 00:00'da değişen hafta numarası
export const haftaNo = z => Math.floor((Math.floor((z + 108e5) / 864e5) + 3) / 7);
export const haftaBas = w => (w * 7 - 3) * 864e5 - 108e5;
const TUR = ['y', 't', 'd'], SAAT = { y: 420, t: 24, d: 300 }, DK = { y: 22, t: .6, d: 16 }, PAY = { y: 180, t: 3, d: 120 };
const ozet = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 20);
const tam = v => { v = Math.floor(Number(v)); return Number.isFinite(v) && v > 0 ? Math.min(v, 1e6) : 0 };
const DD = { hazir: 0, sil: 0, on: new Map() };
async function kur(db) {
  if (DD.hazir) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS hafta(w INTEGER,k TEXT,i TEXT,ad TEXT,y INTEGER,t INTEGER,d INTEGER,z INTEGER,n INTEGER DEFAULT 0,PRIMARY KEY(w,k))'),
    db.prepare('CREATE TABLE IF NOT EXISTS hafta_bil(i TEXT,k TEXT,z INTEGER,PRIMARY KEY(i,k))')]);
  DD.hazir = 1;
}
const gor = ad => ad && !ad.startsWith('!') ? ad : '';
const satir = (r, k, a) => [r.n >= 3 ? '' : gor(r.ad), r[a], r.k === k ? 1 : 0, parseInt(r.i.slice(0, 4), 16) % 900, r.i];
async function liste(db, w, k, adet) {
  const q = await db.batch(TUR.map(a => db.prepare(`SELECT k,i,ad,n,${a} FROM hafta WHERE w=? AND ${a}>0 ORDER BY ${a} DESC,z ASC LIMIT ${adet}`).bind(w)));
  const L = {}; TUR.forEach((a, n) => { L[a] = q[n].results.map(r => satir(r, k, a)) });
  return L;
}
async function yerim(db, w, k, ben) {
  const o = {};
  if (!ben) return o;
  const T = TUR.filter(a => ben[a] > 0);
  if (!T.length) return o;
  const q = await db.batch(T.map(a => db.prepare(`SELECT count(*) s FROM hafta WHERE w=? AND (${a}>? OR ${a}=? AND (z<? OR z=? AND k<?))`).bind(w, ben[a], ben[a], ben.z, ben.z, k)));
  T.forEach((a, n) => { o[a] = [q[n].results[0].s + 1, ben[a]] });
  return o;
}
// g: {c: cihaz numarası, w: hafta, ad, y, t, d, sil, bil}
export async function hafta(g, env, z = Date.now()) {
  const db = env.GUNLUK;
  if (!db) return [{ hata: 'kapali' }, 503];
  const c = String(g && g.c || '');
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(c)) return [{ hata: 'bicim' }, 400];
  await kur(db);
  const w = haftaNo(z), k = await ozet(c + '|hafta');
  if (z - DD.sil > 6 * 36e5) { DD.sil = z; await db.batch([db.prepare('DELETE FROM hafta WHERE w<?').bind(w - 2), db.prepare('DELETE FROM hafta_bil WHERE z<?').bind(z - 21 * 864e5)]) }
  if (g.sil) await db.prepare('DELETE FROM hafta WHERE k=?').bind(k).run();
  else if (g.bil) {
    const i = String(g.bil).replace(/[^a-f0-9]/g, '').slice(0, 20);
    if (i.length === 20) {
      const r = await db.prepare('INSERT OR IGNORE INTO hafta_bil(i,k,z) VALUES(?,?,?)').bind(i, k, z).run();
      if (r.meta && r.meta.changes) await db.prepare('UPDATE hafta SET n=n+1 WHERE i=?').bind(i).run();
    }
  }
  let ben = await db.prepare('SELECT * FROM hafta WHERE w=? AND k=?').bind(w, k).first();
  if (g.ad !== undefined && !g.sil && g.w === w) {
    const ad = adTemiz(g.ad);
    if (!ad) return [{ hata: 'ad' }, 200];
    const sa = (z - haftaBas(w)) / 36e5 + .5, dk = ben ? Math.max(0, z - ben.z) / 6e4 : 0, yeni = {};
    for (const a of TUR) { const v = Math.min(tam(g[a]), Math.floor(SAAT[a] * sa)); yeni[a] = ben ? Math.max(ben[a], Math.min(v, Math.floor(ben[a] + DK[a] * dk + PAY[a]))) : v }
    const art = !ben || TUR.some(a => yeni[a] > ben[a]);
    if (art || ben.ad !== ad) {
      // ad değişince eski bildirimler yeni ada sayılmaz
      const i = ben ? ben.i : await ozet(k + '|' + w + '|' + z), ni = ben && ben.ad === ad ? i : await ozet(k + '|' + ad + '|' + z), zz = art ? z : ben.z, n = ben && ben.ad === ad ? ben.n : 0;
      await db.prepare('INSERT INTO hafta(w,k,i,ad,y,t,d,z,n) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(w,k) DO UPDATE SET i=excluded.i,ad=excluded.ad,y=excluded.y,t=excluded.t,d=excluded.d,z=excluded.z,n=excluded.n').bind(w, k, ni, ad, yeni.y, yeni.t, yeni.d, zz, n).run();
      ben = { w, k, i: ni, ad, ...yeni, z: zz, n };
    }
  }
  const eski = await db.prepare('SELECT * FROM hafta WHERE w=? AND k=?').bind(w - 1, k).first();
  const [L, b, GL, gb] = await Promise.all([liste(db, w, k, 10), yerim(db, w, k, ben), liste(db, w - 1, k, 3), yerim(db, w - 1, k, eski)]);
  return [{ z, w, L, ben: b, gec: { w: w - 1, L: GL, ben: Object.fromEntries(Object.entries(gb).map(([a, q]) => [a, q[0]])) } }, 200];
}
