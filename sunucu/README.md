# Bus Tycoon ortak şehir sunucusu

Ultimate City Bus Tycoon 3D oyununda oyuncuların aynı şehirde birbirini görmesini sağlayan küçük sunucu.
Cloudflare Workers üzerinde, tek bir Durable Object ile çalışır.

- Oyuncuların konumu yalnızca bellekte durur; bağlantı kapanınca silinir.
- Yazışma yoktur: yalnızca araç konumu, araç görünümü, görünen ad, korna ve hazır sözler iletilir.
- Kalıcı tutulanlar: davet kodları, kilit ayarı, şikâyetler ve yasaklar.
- Hata ve hız kayıtları D1'de 45 gün durur: sürüm, telefon modeli, ekran kartı, kare hızı, hata metni, ülke. Ad, ağ adresi ya da cihaz kimliği yazılmaz. Oyuncu Ayarlar'dan kapatabilir.
- Oyuncunun "Hata bildir" ile kendi yazdığı mesaj ve ekran resmi de D1'de durur.

`SAHIP` gizli değişkeni, oyundaki sahip girişinin şifresidir. Boş bırakılırsa sahip işlemleri kapalı kalır.
