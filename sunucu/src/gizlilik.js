// Gizlilik politikası sayfası: /gizlilik adresinde herkese açık durur. Oyunun yolladığı bilgi değişirse bu metin de değişir.
const TR = `
<h1>Gizlilik Politikası</h1>
<p class="k">Ultimate City Bus Tycoon 3D · Geliştirici: Pusat Games<br>Yürürlük: 2 Ocak 2027</p>
<p>Oyun senden ad, telefon numarası, e-posta, konum izni, rehber ya da kamera istemez. Hesap açılmaz. Google Play sürümü mikrofon da istemez. Web sürümü mikrofonu yalnız sen telsizle ya da yolcuyla konuşmak istersen sorar. Hangi bilginin nereye gittiği aşağıda tek tek yazıyor.</p>
<h2 class="oz">Kısaca</h2>
<div class="tb"><table>
<thead><tr><th>Bilgi</th><th>Neden</th><th>Ne kadar kalır</th></tr></thead>
<tbody>
<tr><td>Hata ve hız kaydı: telefon modeli, kare hızı</td><td>Donmayı düzeltmek</td><td>45 gün. Kapatabilirsin.</td></tr>
<tr><td>Hata bildirimi: mesajın, ekran resmi</td><td>Sorununu çözmek</td><td>En çok 180 gün</td></tr>
<tr><td>Online oda: görünen ad, oyundaki yerin</td><td>Birlikte sürmek</td><td>Odadan çıkınca silinir</td></tr>
<tr><td>Haftanın kaptanları: seçtiğin ad, haftalık üç sayın</td><td>Sıralama listesi</td><td>En çok üç hafta. İstediğin an silersin.</td></tr>
<tr><td>Telsiz (yalnız web sürümü): sesin</td><td>Kodlu odada arkadaşınla konuşmak</td><td>Saklanmaz, o an iletilir</td></tr>
<tr><td>Reklam: IP adresi, reklam kimliği</td><td>Google AdMob’un reklam göstermesi</td><td>Google’ın kurallarına göre</td></tr>
<tr><td>YouTube: IP adresi, izlediğin video</td><td>Açtığın videoyu YouTube’un oynatması</td><td>Google’ın kurallarına göre</td></tr>
<tr><td>Satın alma: hangi ürün</td><td>Aldığını sana vermek</td><td>Google Play’de</td></tr>
</tbody></table></div>
<p>Bilgini satmayız. Online oda, sıralama, telsiz, reklam, YouTube ve hata bildirimi yalnız sen istersen çalışır.</p>
<h2>1. Telefonunda kalanlar</h2>
<p>İlerlemen, ayarların, şirketine verdiğin ad ve kaptanının görünüşü yalnız telefonunda durur. Telefonunun yedeklemesi açıksa Google bunları kendi hesabına yedekleyebilir. Oyunu silince telefondaki kayıt da silinir.</p>
<h2>2. Hata ve hız kayıtları</h2>
<p>Oyun donarsa, yavaşlarsa ya da hata verirse düzeltebilmemiz için sunucumuza şunlar gelir: oyunun sürümü, telefonun modeli ve Android sürümü, grafik işlemcisinin adı, ekran boyutu, kare hızı, bellek kullanımı, oyunun hangi bölümünde olduğun, hatanın metni ve bağlandığın ülke. Yanına her açılışta değişen rastgele bir sayı eklenir; bu sayı seni ya da telefonunu tanıtmaz.</p>
<p>IP adresin bu kayıtlara yazılmaz. Aşırı isteği önlemek için sunucunun geçici belleğinde kısa süre tutulur.</p>
<p>Kayıtlar 45 gün sonra silinir. Kapatmak için: <b>Ayarlar → Hata kayıtları</b>.</p>
<h2>3. Hata bildir</h2>
<p>“Hata bildir” sayfasında <b>Gönder</b> dersen yazdığın mesaj, sayfada gördüğün ekran resmi ve telefonunun teknik bilgileri bize gelir. Göndermediğin sürece hiçbir şey gitmez. Bildirimler en geç 180 gün sonra silinir.</p>
<h2>4. Birlikte sür (internetten oynama)</h2>
<p>Yalnız sen bir odaya girersen çalışır. Odadaki oyunculara seçtiğin görünen ad, şirketinin ve hattının adı, seviyen, aracının görünüşü ve oyundaki yerin gider. Yazışma yoktur. Bu bilgiler saklanmaz, odadan çıkınca silinir.</p>
<p><b>Telsiz.</b> Web sürümünde, yalnız kodla girilen odalarda çalışır. Telsiz düğmesini açık tuttuğun sürece sesin sunucumuzdan geçip o an aynı odada olan oyunculara canlı gider. Sesi kaydetmeyiz, dinlemeyiz, yazıya çevirmeyiz. Düğmeyi bırakınca ses gitmez. Telsizi oda sayfasından kapatabilirsin; gizlediğin oyuncunun sesini de duymazsın. Açık sunucularda ve Google Play sürümünde telsiz yoktur.</p>
<p><b>Yolcuyla konuşma.</b> Web sürümünde “Bas konuş” düğmesi telefonunun kendi konuşma tanımasını kullanır. Bu ses bize gelmez; telefonunu ya da tarayıcını yapan şirketin (Apple ya da Google) kurallarına göre işlenir.</p>
<p><b>Haftanın kaptanları.</b> Yalnız listeye kendin katılırsan çalışır. Yazdığın ad ile o hafta taşıdığın yolcu, kusursuz sefer ve dolmuş yolcusu sayısı sunucumuzda saklanır; listeye giren ad ve sayıları bütün oyuncular görür. Gerçek adını yazma. Satırın, aşağıda anlatılan rastgele numaranın geri çevrilemeyen koduna bağlıdır. Kayıtlar en geç üç hafta sonra silinir. Hemen silmek için listenin altındaki “Ayrıl ve sil” düğmesine bas. Uygunsuz bir adı bildirirsen yalnız hangi adın bildirildiği ve kısa kodun en çok üç hafta tutulur. Listeye katılmadan sayfayı açarsan yalnız listeyi getirmek için bağlanılır, hiçbir şey saklanmaz.</p>
<p>Kötüye kullanımı önlemek için oyun telefonunda rastgele bir numara üretir. Sunucu bunu geri çevrilemeyen kısa bir koda dönüştürür. Bir oyuncu şikâyet edilirse görünen adı, bu kod ve tarih saklanır (en çok son 100 şikâyet). Odalardan uzaklaştırılan oyuncunun kodu süresi dolana kadar, en çok bir yıl tutulur.</p>
<h2>5. Reklamlar</h2>
<p>Reklam yalnız sen “İzle” dersen gösterilir; izlemeden de oyunun tamamı oynanır. Reklamları Google AdMob gösterir. Google bunun için IP adresini (yaklaşık konum buradan tahmin edilebilir), reklam kimliğini ve başka cihaz kimliklerini, reklama dokunma gibi etkileşimleri ve uygulamanın çalışma bilgilerini alır; reklam göstermek, ölçmek ve sahteciliği önlemek için kullanır. Yasanın gerektirdiği ülkelerde reklamdan önce iznin sorulur.</p>
<p>Reklam kimliğini telefonunun ayarlarından sıfırlayabilir ya da silebilirsin. Google’ın açıklaması: <a href="https://policies.google.com/technologies/partner-sites">policies.google.com/technologies/partner-sites</a></p>
<h2>6. YouTube</h2>
<p>Oyunda bir YouTube videosu açarsan video YouTube’un kendi oynatıcısında çalar. O zaman telefonun YouTube’a bağlanır; Google IP adresini, cihaz bilgilerini ve izlediğin videoyu alır, çerez ya da benzeri kayıt kullanabilir ve videoda reklam gösterebilir. Video açmazsan oynatıcı YouTube’a bağlanmaz; yalnız çaldığın şarkıların listesinde kapak resimleri YouTube’dan gelir. Listen telefonunda durur, bize gelmez.</p>
<p>YouTube’u kullanınca <a href="https://www.youtube.com/t/terms">YouTube Hizmet Şartları</a> ve <a href="https://policies.google.com/privacy">Google Gizlilik Politikası</a> geçerlidir.</p>
<h2>7. Satın alma</h2>
<p>Ödemeyi Google Play alır. Kart bilgini biz görmeyiz. Google bize yalnız hangi ürünün satın alındığını bildirir.</p>
<h2>8. Bilgiler kiminle paylaşılır</h2>
<p>Bilgilerini satmayız. Sunucularımız Cloudflare’dadır; Cloudflare bilgileri bizim adımıza saklar. Reklamda Google AdMob, ödemede Google Play yer alır. Yasa zorunlu tutarsa yetkili makama bilgi verilir. Bu şirketlerin sunucuları Türkiye dışında olabilir.</p>
<h2>9. Güvenlik</h2>
<p>Oyunla sunucularımız arasındaki bağlantı şifrelidir. Kayıtlara yalnız geliştirici ulaşır.</p>
<h2>10. Çocuklar</h2>
<p>Oyun 13 yaş ve üzeri içindir. 13 yaşından küçük birinin bilgisinin bize geldiğini öğrenirsek sileriz. Anne ve babalar aşağıdaki adrese yazabilir.</p>
<h2>11. Hakların</h2>
<p>Bizde hangi bilginin olduğunu sorabilir, düzeltilmesini ya da silinmesini isteyebilir, işlenmesine karşı çıkabilirsin (6698 sayılı Kanun’un 11. maddesi ve GDPR). Bize e-posta yaz, en geç 30 gün içinde yanıtlarız. Hata kayıtları seni tanıtmadığı için hangisinin sana ait olduğunu bulmamız gerekir; telefon modelini ve yaklaşık tarihi de yaz.</p>
<p>Hata kayıtlarını oyunu çalışır tutmak için (meşru menfaat), internetten oynamayı senin isteğinle, reklamları gereken ülkelerde iznine dayanarak işleriz.</p>
<h2>12. Değişiklikler</h2>
<p>Bu metin değişirse yukarıdaki tarih yenilenir. Önemli bir değişiklik olursa oyunda haber veririz.</p>
<h2>13. İletişim</h2>
<p>Pusat Games · <a href="mailto:pusatgames.studio@gmail.com">pusatgames.studio@gmail.com</a></p>`;

const EN = `
<h1>Privacy Policy</h1>
<p class="k">Ultimate City Bus Tycoon 3D · Developer: Pusat Games<br>Effective: 2 January 2027</p>
<p>The game does not ask for your name, phone number, email, location permission, contacts or camera. There is no account. The Google Play version does not ask for the microphone either. The web version asks for it only if you choose to talk on the room radio or to a passenger. Below is exactly what goes where.</p>
<h2 class="oz">In short</h2>
<div class="tb"><table>
<thead><tr><th>Information</th><th>Why</th><th>How long</th></tr></thead>
<tbody>
<tr><td>Error and speed log: phone model, frame rate</td><td>To fix freezes</td><td>45 days. You can switch it off.</td></tr>
<tr><td>Problem report: your message, screenshot</td><td>To solve your problem</td><td>180 days at most</td></tr>
<tr><td>Online room: display name, position in the game</td><td>To drive together</td><td>Erased when you leave</td></tr>
<tr><td>Captains of the week: the name you choose, three weekly numbers</td><td>The ranking list</td><td>Three weeks at most. You can delete it any time.</td></tr>
<tr><td>Room radio (web version only): your voice</td><td>To talk with friends in a room with a code</td><td>Not stored, passed on live</td></tr>
<tr><td>Ads: IP address, advertising ID</td><td>So Google AdMob can show an ad</td><td>Under Google’s rules</td></tr>
<tr><td>YouTube: IP address, the video you watch</td><td>So YouTube can play the video you open</td><td>Under Google’s rules</td></tr>
<tr><td>Purchases: which product</td><td>To give you what you bought</td><td>On Google Play</td></tr>
</tbody></table></div>
<p>We do not sell your information. Online rooms, the ranking, the room radio, ads, YouTube and problem reports work only if you choose them.</p>
<h2>1. What stays on your phone</h2>
<p>Your progress, settings, company name and the look of your driver stay on your phone only. If backup is switched on, Google may back them up to your own account. Deleting the game deletes the copy on the phone.</p>
<h2>2. Error and speed logs</h2>
<p>If the game freezes, slows down or fails, our server receives: game version, phone model and Android version, graphics chip name, screen size, frame rate, memory use, the part of the game you were in, the error text and the country you connect from. A random number that changes at every launch is added; it does not identify you or your phone.</p>
<p>Your IP address is not written to these logs. It is held briefly in the server’s temporary memory to stop excessive requests.</p>
<p>Logs are deleted after 45 days. To switch them off: <b>Settings → Error logs</b>.</p>
<h2>3. Report a problem</h2>
<p>If you press <b>Send</b> on the “Report a problem” page, we receive your message, the screenshot shown on that page and technical details of your phone. Nothing is sent unless you press Send. Reports are deleted after 180 days at the latest.</p>
<h2>4. Drive together (online play)</h2>
<p>This works only if you enter a room. Players in the room receive the display name you chose, your company and route name, your level, the look of your vehicle and your position in the game. There is no text chat. This information is not stored and is erased when you leave the room.</p>
<p><b>Room radio.</b> It works in the web version and only in rooms entered with a code. While the radio button is on, your voice passes through our server live to the players who are in the same room at that moment. We do not record it, listen to it or turn it into text. When you let go of the button, no sound is sent. You can switch the radio off on the room page, and you do not hear players you have hidden. There is no radio on the public servers or in the Google Play version.</p>
<p><b>Talking to passengers.</b> In the web version the “Hold to talk” button uses your phone’s own speech recognition. That sound does not reach us; it is handled under the rules of the company that makes your phone or browser (Apple or Google).</p>
<p><b>Captains of the week.</b> This works only if you join the list yourself. The name you write and your numbers for that week (passengers carried, perfect trips, dolmuş passengers) are stored on our server; names and numbers that reach the list are visible to all players. Do not write your real name. Your entry is tied to an irreversible code made from the random number described below. Entries are deleted after three weeks at the latest. To delete yours at once, press “Leave and delete” under the list. If you report an unsuitable name, only which name was reported and your short code are kept, for three weeks at most. If you open the page without joining, the game connects only to fetch the list and nothing is stored.</p>
<p>To prevent abuse, the game creates a random number on your phone. The server turns it into a short code that cannot be reversed. If a player is reported, the display name, this code and the date are kept (the last 100 reports at most). The code of a player removed from rooms is kept until the removal ends, one year at most.</p>
<h2>5. Ads</h2>
<p>An ad is shown only if you choose to watch it; the whole game can be played without ads. Ads are provided by Google AdMob. For this, Google receives your IP address (which can be used to estimate a general location), advertising ID and other device identifiers, interactions such as taps on an ad, and diagnostic information about the app, and uses them to show and measure ads and prevent fraud. Where the law requires it, you are asked for consent before an ad.</p>
<p>You can reset or delete your advertising ID in your phone settings. More from Google: <a href="https://policies.google.com/technologies/partner-sites">policies.google.com/technologies/partner-sites</a></p>
<h2>6. YouTube</h2>
<p>If you open a YouTube video in the game, it plays in YouTube’s own player. Your phone then connects to YouTube; Google receives your IP address, device information and the video you watch, may use cookies or similar storage, and may show ads in the video. If you do not open a video, the player does not connect to YouTube; only the cover pictures in your list of played songs come from YouTube. The list stays on your phone and is not sent to us.</p>
<p>When you use YouTube, the <a href="https://www.youtube.com/t/terms">YouTube Terms of Service</a> and the <a href="https://policies.google.com/privacy">Google Privacy Policy</a> apply.</p>
<h2>7. Purchases</h2>
<p>Google Play handles payment. We never see your card details. Google only tells us which product was bought.</p>
<h2>8. Who receives the information</h2>
<p>We do not sell your information. Our servers run on Cloudflare, which stores the information on our behalf. Google AdMob is involved in ads and Google Play in payments. Information is given to authorities if the law requires it. The servers of these companies may be outside your country.</p>
<h2>9. Security</h2>
<p>The connection between the game and our servers is encrypted. Only the developer can access the logs.</p>
<h2>10. Children</h2>
<p>The game is for ages 13 and over. If we learn that we have received information from a child under 13, we delete it. Parents can write to the address below.</p>
<h2>11. Your rights</h2>
<p>You can ask what information we hold, ask for it to be corrected or deleted, and object to its use (GDPR and Turkish Law No. 6698). Write to us by email; we answer within 30 days. As error logs do not identify you, please include your phone model and the approximate date so that we can find yours.</p>
<p>We process error logs to keep the game working (legitimate interest), online play at your request, and ads based on your consent where required.</p>
<h2>12. Changes</h2>
<p>If this text changes, the date above is updated. We announce important changes in the game.</p>
<h2>13. Contact</h2>
<p>Pusat Games · <a href="mailto:pusatgames.studio@gmail.com">pusatgames.studio@gmail.com</a></p>`;

export const GIZLILIK = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Gizlilik Politikası (Privacy Policy) · Ultimate City Bus Tycoon 3D · Pusat Games</title>
<style>
:root{color-scheme:light dark;--z:#fbfaf7;--y:#1d2327;--s:#5c676e;--c:#e2ddd2;--b:#0b5f8a}
@media (prefers-color-scheme:dark){:root{--z:#14181b;--y:#e8ecee;--s:#9aa6ad;--c:#2c3439;--b:#7cc4ea}}
*{box-sizing:border-box}
body{margin:0;background:var(--z);color:var(--y);font:17px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:42rem;margin:0 auto;padding:1.5rem 1.15rem 4rem}
nav{display:flex;gap:1.1rem;padding-bottom:.9rem;border-bottom:1px solid var(--c)}
nav a{padding:.45rem 0;font-weight:600}
h1{font-size:1.75rem;line-height:1.2;margin:1.6rem 0 .4rem;text-wrap:balance}
h2{font-size:1.12rem;line-height:1.35;margin:1.7rem 0 .35rem}
p{margin:.45rem 0}
.k{color:var(--s)}
a{color:var(--b);overflow-wrap:anywhere}
section+section{margin-top:2.6rem;border-top:1px solid var(--c)}
.tb{overflow-x:auto;margin:.6rem 0 .8rem}
table{width:100%;border-collapse:collapse;font-size:.93rem;line-height:1.4}
th,td{text-align:left;vertical-align:top;padding:.6rem .7rem .6rem 0;border-bottom:1px solid var(--c)}
th:last-child,td:last-child{padding-right:0}
th{color:var(--s);font-weight:600}
td:first-child{width:42%}
</style>
</head>
<body>
<main>
<nav aria-label="Dil / Language"><a href="#tr">Türkçe</a><a href="#en">English</a></nav>
<section id="tr" lang="tr">${TR}
</section>
<section id="en" lang="en">${EN}
</section>
</main>
</body>
</html>
`;
