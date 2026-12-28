# Bus Tycoon ortak şehir sunucusu

Ultimate City Bus Tycoon 3D oyununda oyuncuların aynı şehirde birbirini görmesini sağlayan küçük sunucu.
Cloudflare Workers üzerinde, tek bir Durable Object ile çalışır.

- Oyuncuların konumu yalnızca bellekte durur; bağlantı kapanınca silinir.
- Yazışma yoktur: yalnızca araç konumu, araç görünümü, görünen ad, korna ve hazır sözler iletilir.
- Kalıcı tutulanlar: davet kodları, kilit ayarı, şikâyetler ve yasaklar.

`SAHIP` gizli değişkeni, oyundaki sahip girişinin şifresidir. Boş bırakılırsa sahip işlemleri kapalı kalır.
