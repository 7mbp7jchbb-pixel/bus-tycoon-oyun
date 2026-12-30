// yerel.mjs: sunucuyu Cloudflare olmadan Node'da çalıştırır (yalnız deneme için; canlıya gitmez)
import http from 'node:http';
import crypto from 'node:crypto';
import v8 from 'node:v8';
import { registerHooks } from 'node:module';

class SahteSoket {
  constructor() { this.ek = null; this.acik = true; this.karsi = null; this.kabul = ''; this.etiket = []; this.bek = []; this.kap = null }
  accept() { this.kabul = 'std' }
  send(m) { if (!this.acik) throw new Error('kapalı sokete yazıldı'); if (typeof m !== 'string' && !(m instanceof ArrayBuffer)) throw new Error('metin değil'); if (this.karsi) this.karsi.gonder(m); else this.bek.push(m) }
  close(kod, neden) { if (!this.acik) return; this.acik = false; if (this.karsi) this.karsi.kapat(kod, neden); else this.kap = [kod, neden] }
  serializeAttachment(o) { const b = v8.serialize(o); if (b.length > 2048) throw new Error('ek 2048 baytı aştı: ' + b.length); this.ek = b }
  deserializeAttachment() { return this.ek ? v8.deserialize(this.ek) : null }
}
globalThis.WebSocketPair = class { constructor() { const s = new SahteSoket(); this[0] = { sunucu: s }; this[1] = s } };
globalThis.WebSocketRequestResponsePair = class { constructor(a, b) { this.request = a; this.response = b } };
const R0 = globalThis.Response;
globalThis.Response = class extends R0 {
  constructor(b, i) { if (i && i.status === 101) { super(null, { status: 200 }); this._ws = i.webSocket } else super(b, i) }
  get status() { return this._ws ? 101 : super.status }
  get webSocket() { return this._ws }
};
class SahteDurum {
  constructor() {
    this.soketler = []; this.oto = null; const m = this.m = new Map();
    this.storage = {
      get: async k => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)) }, delete: async k => m.delete(k),
      list: async ({ prefix = '' } = {}) => new Map([...m].filter(([k]) => k.startsWith(prefix)).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([k, v]) => [k, structuredClone(v)]))
    };
  }
  acceptWebSocket(ws, tags = []) { ws.kabul = 'uyku'; ws.etiket = tags; this.soketler.push(ws) }
  getWebSockets(tag) { this.soketler = this.soketler.filter(w => w.acik || w.kapaniyor); return this.soketler.filter(w => !tag || w.etiket.includes(tag)) }
  setWebSocketAutoResponse(p) { this.oto = p }
}

registerHooks({ resolve(ad, bag, sonraki) { return ad === 'cloudflare:workers' ? { url: new URL('./sahte-cf.mjs', import.meta.url).href, shortCircuit: true } : sonraki(ad, bag) } });
const { default: isci, Dunya, kaynak } = await import('../src/index.js');
export { kaynak };
const durum = new SahteDurum();
const env = { SAHIP: process.env.SAHIP ?? 'deneme-sifresi', IZINLI: process.env.IZINLI ?? '*', DUNYA: { idFromName: n => n, get: () => ({ fetch: r => dunya.fetch(r) }) } };
let dunya = new Dunya(durum, env);
export const say = { ileti: 0, oto: 0, gonder: 0 };

const cerceve = (op, veri) => { const n = veri.length; let b; if (n < 126) { b = Buffer.alloc(2); b[1] = n } else if (n < 65536) { b = Buffer.alloc(4); b[1] = 126; b.writeUInt16BE(n, 2) } else { b = Buffer.alloc(10); b[1] = 127; b.writeBigUInt64BE(BigInt(n), 2) } b[0] = 0x80 | op; return Buffer.concat([b, veri]) };
const govde = q => new Promise(o => { const p = []; q.on('data', d => p.push(d)); q.on('end', () => o(Buffer.concat(p))) });
const istek = (q, g) => { const h = new Headers(); for (const [k, v] of Object.entries(q.headers)) if (!['content-length', 'connection', 'host'].includes(k)) h.set(k, Array.isArray(v) ? v.join(',') : v); h.set('CF-Connecting-IP', q.headers['x-sahte-ip'] || q.socket.remoteAddress || ''); return new Request('http://' + q.headers.host + q.url, { method: q.method, headers: h, body: g && g.length ? g : undefined }) };

export const srv = http.createServer(async (q, a) => {
  try {
    if (q.url === '/__uyut') { dunya = new Dunya(durum, env); a.end('uyutuldu'); return }
    if (q.url === '/__say') { a.end(JSON.stringify({ ...say, soket: durum.getWebSockets().length, depo: [...durum.m.keys()] })); return }
    const g = ['GET', 'HEAD', 'OPTIONS'].includes(q.method) ? null : await govde(q), y = await isci.fetch(istek(q, g), env);
    a.writeHead(y.status, Object.fromEntries(y.headers)); a.end(Buffer.from(await y.arrayBuffer()));
  } catch (e) { console.error('HATA http', e); a.writeHead(500); a.end('hata') }
});
srv.on('upgrade', async (q, sok) => {
  try {
    const y = await isci.fetch(istek(q), env);
    if (y.status !== 101) { sok.end('HTTP/1.1 ' + y.status + ' Ret\r\ncontent-length: 0\r\n\r\n'); return }
    const kabul = crypto.createHash('sha1').update(q.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
    sok.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + kabul + '\r\n\r\n');
    const uc = y.webSocket.sunucu;
    const kapKod = (kod, neden) => { const n = Buffer.from(String(neden || '')); const b = Buffer.alloc(2 + n.length); b.writeUInt16BE(kod || 1000, 0); n.copy(b, 2); return b };
    uc.karsi = { gonder: m => { say.gonder++; try { sok.write(typeof m === 'string' ? cerceve(1, Buffer.from(m)) : cerceve(2, Buffer.from(new Uint8Array(m)))) } catch (e) {} }, kapat: (kod, neden) => { try { sok.write(cerceve(8, kapKod(kod, neden))); sok.end() } catch (e) {} } };
    for (const m of uc.bek) uc.karsi.gonder(m); uc.bek = [];
    if (uc.kap) { uc.karsi.kapat(...uc.kap); return }
    let tam = Buffer.alloc(0), sira = Promise.resolve();
    const kapandi = (kod, neden) => { if (!uc.acik) return; if (uc.kabul === 'uyku') { uc.kapaniyor = true; uc.acik = false; sira = sira.then(async () => { try { await dunya.webSocketClose(uc, kod, neden, true) } catch (e) { console.error('HATA kapanış', e) } uc.kapaniyor = false }) } else uc.acik = false };
    sok.on('data', d => {
      tam = Buffer.concat([tam, d]);
      for (;;) {
        if (tam.length < 2) return;
        const op = tam[0] & 15, mask = tam[1] & 128; let n = tam[1] & 127, i = 2;
        if (n === 126) { if (tam.length < 4) return; n = tam.readUInt16BE(2); i = 4 } else if (n === 127) { if (tam.length < 10) return; n = Number(tam.readBigUInt64BE(2)); i = 10 }
        const mk = mask ? tam.subarray(i, i + 4) : null; if (mask) i += 4;
        if (tam.length < i + n) return;
        const v = Buffer.from(tam.subarray(i, i + n)); if (mk) for (let j = 0; j < n; j++) v[j] ^= mk[j & 3];
        tam = tam.subarray(i + n);
        if (op === 1) { const t = v.toString(); if (durum.oto && t === durum.oto.request) { say.oto++; sok.write(cerceve(1, Buffer.from(durum.oto.response))) } else if (uc.kabul === 'uyku' && uc.acik) { say.ileti++; sira = sira.then(() => dunya.webSocketMessage(uc, t)).catch(e => console.error('HATA ileti', e)) } }
        else if (op === 2 && uc.kabul === 'uyku' && uc.acik) { say.ileti++; const ab = v.buffer.slice(v.byteOffset, v.byteOffset + v.length); sira = sira.then(() => dunya.webSocketMessage(uc, ab)).catch(e => console.error('HATA ses', e)) }
        else if (op === 8) { kapandi(v.length >= 2 ? v.readUInt16BE(0) : 1005, v.subarray(2).toString()); try { sok.write(cerceve(8, v.subarray(0, 2))); sok.end() } catch (e) {} }
        else if (op === 9) sok.write(cerceve(10, v));
      }
    });
    sok.on('close', () => kapandi(1006, '')); sok.on('error', () => kapandi(1006, ''));
  } catch (e) { console.error('HATA yükseltme', e); try { sok.destroy() } catch (q) {} }
});
export const baslat = port => new Promise(o => srv.listen(port, '127.0.0.1', () => o(srv.address().port)));
if (process.argv[1] && process.argv[1].endsWith('yerel.mjs')) { const p = await baslat(+process.argv[2] || 8791); console.log('ortak sunucu (yerel) ' + p) }
