# Bakiye — üçüncü film

Starbucks'ın ön ödemeli kartlardan doğan iki finansal avantajı: müşterilere borçlu olunan ~1,7 milyar $'lık ürün
(sürekli, faizsiz bir finansman kaynağı) ve hiç kullanılmayacağı öngörülen bakiyelerden yılda 222 milyon $ gelir.
1080×1920, 30 fps, 36,7 sn (1100 kare), Türkçe dış ses. Üretim: `npm run film -- bakiye` (dış ses kaydı gerekli, aşağıda).
Durum: **kullanıcı onaylı; nihai render alındı.**

## Stil briefi (kullanıcıdan)
- **Ton ve tempo:** kısa, hızlı, dinamik, şaşırtıcı; Kavurma'dan belirgin biçimde daha hareketli (kamera, ölçek
  değişimi, ritmik animasyon, yaratıcı geçiş). Her hareket anlatıya hizmet eder. Bağımsız, sofistike editoryal kısa
  belgesel hissi; Starbucks reklamı estetiği yok, logo yok.
- **Palet** (`palette.ts`, sistem belirteçleri değişmedi): kırık beyaz/krem zemin · Starbucks yeşili #00754A baskın
  vurgu · koyu orman yeşili derinlik/gölge · kömür siyahı tipografi · soluk altın yalnızca para için.
- **Dış ses:** ElevenLabs, Onur klon sesi (kullanıcı onaylı); Kavurma'daki ses profili (stability ≈ 56,
  similarity ≈ 78). Enerjik, meraklı, doğal; spiker tonu yok. Vurgu farkları: açılış paradoksu, 222 milyon,
  Manhattan, final cümlesi.
- **Ekranda ek not yok:** "yaklaşık / ortalama" gibi notlar ekrana yazılmaz; kullanıcı caption'a alır.

## Dış ses (kilitli — kelime değiştirilmez)
1. Tuhaf ama gerçek: Starbucks, müşterilerine henüz servis etmediği yaklaşık 1,7 milyar dolarlık ürün borçlu.
2. Nasıl mı?
3. Milyonlarca insan Starbucks kartına para yüklüyor. Birileri kahvesini alırken, başkaları yeniden para yüklüyor.
4. Böylece Starbucks, müşterilerinden sürekli bir finansman kaynağı sağlıyor.
5. Üstelik şirket, hiç kullanılmayacağı öngörülen kart bakiyelerinden 2026 yılında 222 milyon dolar gelir elde etti.
6. Manhattan'da yaklaşık 175 daire satın almaya yetecek kadar para!
7. Modern kapitalizmde şirketler sadece tüketimimizden değil, tüketme ihtimalimizden bile para kazanabiliyor.

## Görsel konsept — "Yapılmamış kahveler duvarı"
Tek sembol: kesik çizgili, markasız, kapaklı boş karton bardak = parası ödenmiş ama henüz yapılmamış ürün. İki rakam iki
ayrı görsel birim: 1,7 milyar duvarın kendisi (bir tarihte bekleyen stok), 222 milyon duvardan ayrılan altın yığınlar
(bir yılda biriken gelir); oranlanmaz, toplanmaz.

| Dış ses | Sahne |
|---|---|
| Tuhaf ama gerçek: Starbucks… | İlk kare: tek boş bardak yakından, kanca. "Starbucks" kelimesiyle bardağa yeşil kalemle isim yazılır (logo yok; barista kalemi = erken marka referansı). |
| …1,7 milyar dolarlık ürün borçlu. | 40× geri çekilme; sonunda alttan bakış perspektifi, duvar izleyicinin üstüne eğilir; dipte elinde bardak tutan, başı yukarıda bir insan; zemine düşen gölge. |
| Nasıl mı? | Duvarın tepesine dalış (perspektif düzleşir). |
| Milyonlarca insan… yüklüyor. Birileri… başkaları… | Gökten kartlar yağar, tepeye oturup bardağa döner · kırbaç kamera dibe: bardaklar yeşille dolup düşer, sütunlar iner · geri çekilme: iki akış, duvar hiç boşalmaz. |
| Böylece… sürekli bir finansman kaynağı… | Alçak kadraj: duvarın altından hiç durmayan altın akış; "Sürekli *finansman*" altta. |
| Üstelik… 222 milyon dolar gelir… | Kamera duvarı yukarı iter, zemin açılır: öngörülen bardaklar altına döner, duvardan kopup öne doğru büyüyerek iç içe yığınlara uçar; yerleri boş kalır. |
| Manhattan'da… 175 daire… | Altın yığınlar gökdelenlere uzar, nehir yükselir; kenar çizgileri katlara bölünür, tam 175 pencere yanar. |
| Modern kapitalizmde… tüketme ihtimalimizden bile… | Manhattan bir karoya küçülür: bardak duvarları, hediye kartları, biletler, abonelik takvimleri, telefonlar, hediye kutularından oluşan ön ödeme ekonomisi ızgarası. "Tüketimimizden" ile hepsi dolu ve yeşil; "değil, tüketme" ile merkezden dışa bir dalga hepsini kesik çizgili boş biçime (ihtimal), bir kısmını altına (hiç kullanılmayan) çevirir. Final cümlesi altta. |

## Dış ses kaydı
`audio/vo/bakiye-c.mp3` — ElevenLabs eleven_v4, "Turkish Onur" klon sesi (kullanıcı onaylı). Kişisel ses klonu: depoya
girmez (.gitignore); yeniden üretmek için `recording.ts`'teki metin ve etiketlerle aynı ses/model. 4 çekim üretildi
(~2.650 kredi): ilk ikisi ~38 sn (yavaş); `[energetic] [quickly]` yönlendirmesiyle ikinci tur ~35,6 sn → C seçildi,
kesimsiz ve işlemsiz kullanıldı. Kelime zamanları: ElevenLabs Scribe; silencedetect ile doğrulandı.
Not: v4 modelinde stability/similarity ayarı bu araçtan verilemedi; ses profili klonun kendisi.

## Ses
Yalnızca CC0 (`audio/library/`): Kenney Impact/Interface/RPG + Meta naylon gitar. 120 olay; kart oturuşları, servisler,
altın dönüşleri, yığına düşüşler ve pencere yanışları görüntünün kendi olay modellerinden hesaplanır (ses tam o kareye
oturur). Miks: efekt veriyolu dış sesin ~12,6 LU altında, ducking 2,5 dB, +1 dB sabit ana kazanç → −19,2 LUFS, tepe −1,0 dBFS.

## Altyazı (gömülü)
Standart katman (`subtitles.tsx`, veri `script.ts → subs`): her zaman aynı yerde (alt kenar 1500 px), hareketsiz,
en çok iki satır; kömür şerit üzerinde kâğıt rengi sans (kullanıcı seçimi; okunurluk için "kutu yok" kuralına bilinçli
istisna). İlke: dış ses o anda ekranda yazanı aşağı yukarı söylüyorsa o bölümde altyazı yoktur. `script.ts` altyazı ile
ekran metninin aynı karede olmasını derleme anında hata olarak yakalar (çıkış animasyonu dahil).

## Teslim
`out/bakiye/bakiye.mp4` (depoda değil): görüntü + miks · `bakiye_reels.mp4`: aynı görüntü, sosyal medya için ses
master'ı (−14 LUFS hedef, gerçek tepe −1 dBTP) · `dis_ses.wav`, `efektler.wav` ayrı kanallar (işlemsiz).

## Dosyalar
`subtitles.tsx` altyazı · `palette.ts` palet · `cup.ts` bardak/kart geometrisi · `wall.ts` duvar modeli, canlı sistem, perspektifli kamera ·
`wallscene.tsx` açılıştan 222 milyona kesintisiz duvar sahnesi · `manhattan.tsx` silüet (yığın → bina, 175 pencere) ·
`finale.tsx` ön ödeme ekonomisi ızgarası · `recording.ts` kayıt ve kelime zamanları · `script.ts` işaret listesi ·
`ses.ts` ses olayları · `Film.tsx` sahneleme.

## Doğruluk notu
**Kaynak durumu:** Starbucks rakamları kullanıcının araştırma notundan (1 Aralık 2026). SEC sayfaları bu çalışma
ortamından açılamadı (ağ izni yok); yayın öncesi aşağıdaki dipnotlarla bir kez karşılaştırılmalı. Ekranda ek not
yoktur; "yaklaşık", "mali yıl", "medyan" gibi bağlam caption'a gider.

| İfade | Değer / anlatım | Kaynak | Durum |
|---|---|---|---|
| Bir yılda 222 milyon dolar | MY2026 breakage: 198,2 (şirket mağazaları) + 24,0 (lisanslı) = 222,2 milyon $ | 10-K 2026, Note 1 — Stored Value Cards | Araştırma notundan; doğrulanmadı |
| Yıllar arasında istikrarlı | 2023: 215,0 · 2024: 207,6 · 2025: 222,4 · 2026: 222,2 | 10-K 2025 ve 2026 | Filmde kullanılmıyor (arka plan) |
| Para önce alınır, gelir sayılmaz | ön ödemeli bakiye = yükümlülük ("sana bir kahve borçlu") | 10-K 2026, Note 1 | Uygun |
| Harcanmayacak pay tahmin edilir, zamanla gelir olur | geçmiş kullanım verisi; fiili kullanıma orantılı kayıt | 10-K 2026, Note 1 | Uygun |
| "~1,7 milyar dolarlık kahve borçlu" | 27.09.2026 itibarıyla ön ödemeli kart + Starbucks Rewards yükümlülüğü 1,6787 milyar $ | 10-K 2026, Deferred Revenues | Araştırma notundan; doğrulanmadı. Puanlar dahil olduğu için "yüklenen nakit" denmez; "parası ödenmiş" ifadesi puanlar için de geçerli (puanın karşılığı ödenmiş alışverişten ayrılır). Nestlé ön ödemesinin bu satıra dahil olmadığı kontrol edilmeli |
| "Faiz ödemediği bir para" | ön ödeme ekonomik olarak faizsiz finansmana benzer | araştırma notu | Uygun; banka/kredi/mevduat denmez |
| "Sürekli bekleyen" | bakiye mevsimsel dalgalanır, sıfıra inmez | — | Anlatısal; tek tarihteki stok |
| "2026 yılında" | Starbucks mali yılı 2026 (29.09.2025–27.09.2026) | 10-K 2026 | Caption'da "mali yıl" belirtilmeli |
| "Manhattan'da yaklaşık 175 daire" | 222,2 milyon $ ÷ 175 ≈ 1,27 milyon $/daire | Manhattan medyan satış fiyatı 2026: 1Ç ~1,2–1,23 milyon $, 2Ç ~1,25–1,3 milyon $ (Corcoran, Miller/Elliman, PropertyShark) | Uygun (medyan, co-op + condo karışık); caption'da "medyan daire fiyatıyla" |
| "Tüketme ihtimalimizden bile" | ön ödeme + öngörülen kullanılmama | — | Editoryal genelleme; Starbucks verisi iddiası değil |
| 1,7 milyar ile 222 milyon | stok (bir tarihte) ≠ akış (bir yıl) | araştırma notu | Oranlanmaz, toplanmaz; görselde ayrı birimler (duvar vs. sayaç) |
| "Satılmayan kahveler" | kartla kahve dışı ürün de alınır | — | Anlatısal kısaltma |

**Kullanılmayacak / söylenmeyecek:** 222 milyon $ *kâr* değil, *gelir*dir; unutulan nakit miktarı değildir. Starbucks
banka değildir. 1,68 milyar $ yükümlülük (sadakat puanları dahil) ile 222 milyon $ oranlanmaz. Rakamlar konsolidedir,
Türkiye'ye özgü değildir. Sahipsiz bakiye düzenlemeleri ülkeye göre değişir. Logo/marka görseli kullanılmaz.

Kaynaklar:
1. Starbucks 10-K, MY sonu 27.09.2026 — sec.gov/Archives/edgar/data/829224/000082922426000162/R29.htm
2. Starbucks 10-K, MY sonu 28.09.2025 — sec.gov/Archives/edgar/data/829224/000082922425000114/sbux-20250928_htm.xml
3. Deferred Revenues tablosu — sec.gov/Archives/edgar/data/829224/000082922426000162/R38.htm
4. Manhattan medyan satış fiyatı — inhabit.corcoran.com/manhattan-real-estate-market-report-2q-2026 · propertyshark.com/mason/market-trends/residential/nyc/manhattan
