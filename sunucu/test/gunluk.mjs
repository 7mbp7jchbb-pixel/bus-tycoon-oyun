// gunluk.mjs: /gunluk ve /bildir yolları, sahte D1 ile
import { registerHooks } from 'node:module';
registerHooks({ resolve(s, c, n) { return s === 'cloudflare:workers' ? { url: 'data:text/javascript,export class DurableObject{constructor(c,e){this.ctx=c;this.env=e}}', shortCircuit: true } : n(s, c) } });
globalThis.WebSocketRequestResponsePair = class {};
const { default: W } = await import('../src/index.js');
const Y = [];
const D1 = { prepare: q => ({ bind: (...v) => ({ q, v, run: async () => { Y.push([q, v]) } }) }), batch: async L => { for (const x of L) Y.push([x.q, x.v]) } };
const env = { GUNLUK: D1, DUNYA: { idFromName: () => 1, get: () => ({ fetch: async () => new Response('do') }) } };
const U = 'https://ucbt-ortak.ornek.workers.dev', O = 'https://oyun.ornek.workers.dev';
const at = async (yol, g, o = O, ip = '1.1.1.1') => { const r = await W.fetch(new Request(U + yol, { method: 'POST', headers: { Origin: o, 'content-type': 'text/plain', 'CF-Connecting-IP': ip }, body: typeof g === 'string' ? g : JSON.stringify(g) }), env); return [r.status, await r.text(), r.headers.get('access-control-allow-origin')] };
let ok = 0, kt = 0; const b = (ad, s) => { if (s) ok++; else { kt++; console.log('KOTU', ad) } };
let r = await at('/gunluk', { s: 96, o: 'abc12345', c: 'SM-A135F', p: 'Android 14', g: 'Adreno', w: '900x400@2.6', l: [{ k: 'hiz', r: 'Tam 1', f: 41.2, f1: 55, b: 800, y: 'sürüş', m: '' }, { k: 'hata', m: 'x is not\ndefined' }] });
b('kayıt', r[0] === 200 && r[2] === O && Y.filter(x => x[0].startsWith('INSERT INTO kayit')).length === 2 && Y[0][1].length === 15);
b('yabancı kaynak', (await at('/gunluk', { l: [{ k: 'a' }] }, 'https://baska.com'))[0] === 403);
b('boş', (await at('/gunluk', { l: [] }))[0] === 400); b('bozuk', (await at('/gunluk', 'xx{'))[0] === 400);
b('büyük', (await at('/gunluk', 'x'.repeat(9100)))[0] === 413);
r = await at('/bildir', { s: 96, k: 'Kasma', o: 'a', y: 'kasıyor', g: 'bilgi', r: 'A'.repeat(500) }); b('bildirim', r[0] === 200 && Y.at(-1)[0].includes('bildirim') && Y.at(-1)[1][4] === 'kasıyor');
b('bildirim boş', (await at('/bildir', { y: '', r: '' }))[0] === 400); b('kötü resim', (await at('/bildir', { y: 'a', r: '<script>' }))[0] === 200 && Y.at(-1)[1][6] === '');
let s = 0; for (let i = 0; i < 12; i++) s = (await at('/bildir', { y: 'a' }, O, '2.2.2.2'))[0]; b('sınır', s === 429);
b('GET', (await W.fetch(new Request(U + '/gunluk', { headers: { Origin: O } }), env)).status === 404);
b('eski yol', (await at('/giris', { d: 'x' }))[1] === 'do');
b('bağsız', (await W.fetch(new Request(U + '/gunluk', { method: 'POST', headers: { Origin: O }, body: '{}' }), { DUNYA: env.DUNYA })).status === 503);
{ const g = await W.fetch(new Request(U + '/gizlilik'), env), h = await g.text(); b('gizlilik', g.status === 200 && /text\/html/.test(g.headers.get('content-type')) && h.includes('Gizlilik Politikası') && h.includes('Privacy Policy') && h.includes('pusatgames.studio@gmail.com') && !/undefined|\$\{/.test(h));
  b('gizlilik HEAD', (await W.fetch(new Request(U + '/gizlilik', { method: 'HEAD' }), env)).status === 200); b('gizlilik POST', (await W.fetch(new Request(U + '/privacy', { method: 'POST', body: 'x' }), env)).status === 405); }
b('eski kayıt silinir', Y.some(x => x[0].startsWith('DELETE FROM kayit')) && Y.some(x => x[0].startsWith('DELETE FROM bildirim')));
b('uygulama kaynağı', (await at('/gunluk', { s: 96, l: [{ k: 'acilis' }] }, 'https://appassets.androidplatform.net', '3.3.3.3'))[0] === 200); b('benzer adres', (await at('/gunluk', { l: [{ k: 'a' }] }, 'https://appassets.androidplatform.net.kotu.com', '3.3.3.4'))[0] === 403);
console.log(ok + ' iyi, ' + kt + ' kötü');
