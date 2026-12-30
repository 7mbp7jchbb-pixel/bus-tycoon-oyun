process.env.SAHIP = '';
const { baslat } = await import('./yerel.mjs');
const port = await baslat(0);
const r = await fetch('http://127.0.0.1:' + port + '/sahip', { method: 'POST', headers: { Origin: 'http://oyun.test' }, body: JSON.stringify({ sifre: '' }) });
const j = await r.json(); console.log(j.hata === 'kapali' ? 'ok   şifre konmamışsa sahip girişi kapalı' : 'HATA ' + JSON.stringify(j)); process.exit(j.hata === 'kapali' ? 0 : 1);
