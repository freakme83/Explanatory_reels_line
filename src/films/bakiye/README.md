# Bakiye — referans üretim (onaylı, Aralık 2026)

> Yeniden kullanılabilir yöntemler `docs/teknik-katalog.md`'de, yaratıcı akıl yürütme `docs/yaratici-ilkeler.md`'de,
> süreç dersleri `docs/verimlilik.md`'de. Bu dosya filme özgü kayıttır: yeni filmde kural olarak taşınmaz.

Starbucks'ın ön ödemeli kartlardan doğan iki finansal avantajı: müşterilere borçlu olunan ~1,7 milyar $'lık ürün
(sürekli, faizsiz bir finansman kaynağı) ve hiç kullanılmayacağı öngörülen bakiyelerden yılda 222 milyon $ gelir.
1080×1920, 30 fps, 36,7 sn (1100 kare), Türkçe dış ses. Üretim: `npm run film -- bakiye` (dış ses kaydı gerekli, aşağıda).
Durum: **kullanıcı onaylı nihai sürüm; görüntüsü, sesi ve kaynak kodu değiştirilmez.** Kullanıcı değerlendirmesi:
estetik, anlatım ve animasyon kalitesi açısından Reels Line için başarılı referans.

Onaylı kareler: `docs/referans/bakiye_kareler.jpg` (soldan sağa, üst sıra: 0 · 1,7 · 3,2 · 5,3 · 7,7 · 9,7 · 11,5 ·
13,5 sn; alt sıra: 17,2 · 21,7 · 24,0 · 26,3 · 28,7 · 31,0 · 33,3 · 36,3 sn).

## Onay kapıları (nasıl ilerlendi)
1. Araştırma notu (kullanıcıdan) → doğruluk notu. 2. Kurgu taslağı v1 (unutulan bakiye) → v2 (stok + akış, iki
mekanizma) → kullanıcı **dış ses metnini kendisi kilitledi** ve yaratıcı yön verdi. 3. Üç kritik anın stil kareleri
(açılış, canlı sistem, Manhattan) → onay + "ölçek hissi zayıf" geri bildirimi (perspektif, gölge, okunaklı insan).
4. Dış ses (ElevenLabs) → 5. ½ ölçek hareketli önizleme (ses dahil) → onay. 6. Altyazı: 2–3 örnek kare → ilk yorum
geri alındı, ilke netleşti, şerit biçimi seçildi. 7. Nihai render + ses master'ı.

## Stil briefi (kullanıcıdan)
- **Ton ve tempo:** kısa, hızlı, dinamik, şaşırtıcı; Kavurma'dan belirgin biçimde daha hareketli (kamera, ölçek
  değişimi, ritmik animasyon, yaratıcı geçiş). Her hareket anlatıya hizmet eder. Bağımsız, sofistike editoryal kısa
  belgesel hissi; Starbucks reklamı estetiği yok, logo yok.
- **Palet** (`palette.ts → pal`, sistem belirteçleri değişmedi):

  | Rol | Ad | Hex | Görev |
  |---|---|---|---|
  | Zemin | paper | #F3EEE3 | kırık beyaz ana zemin |
  | Zemin 2 | cream | #E9DFCB | bardak kılıfı, ikincil yüzey |
  | Bardak | cup | #FBF8F1 | yapılmamış kahve (boş bardak) |
  | Vurgu | green | #00754A | servis edilen/gerçekleşen; birim yazıları, kart bandı |
  | Derinlik | forest / forestDeep | #1F3D33 / #142921 | duvarın içi, binalar, karolar / gölge, nehir |
  | Tipografi | ink | #1C1A18 | metin, kontur, altyazı şeridi |
  | Para | gold / goldPale / goldDeep | #CDB173 / #E6D6A8 / #A88B4E | kartlar, altın bardaklar, yığınlar, pencereler |

  Tipografi: sistem varsayılanı (Fraunces + Schibsted Grotesk); altyazı Schibsted 44 px / 600.
- **Dış ses:** kullanıcının ElevenLabs klon sesi ("Turkish Onur"). Enerjik, meraklı, doğal; spiker tonu yok. Vurgu
  farkları: açılış paradoksu, 222 milyon, Manhattan, final cümlesi (etiketlerle yönlendirildi, aşağıda).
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
Not: MCP'deki `creative_generate_speech` aracı stability/similarity parametresi almadı; Kavurma'nın ayarları
(56/78) **uygulanmadı**. Ses karakteri klonun kendisi + yönlendirme etiketleri. Ölçülen hız 5,6 hece/sn.

Üretim girdisi (birebir; köşeli parantezler seslendirilmez):
```
[energetic] [quickly] Tuhaf ama gerçek: Starbucks, müşterilerine henüz servis etmediği yaklaşık 1,7 milyar dolarlık ürün borçlu.
[curious] Nasıl mı?
[energetic] [quickly] Milyonlarca insan Starbucks kartına para yüklüyor. Birileri kahvesini alırken, başkaları yeniden para yüklüyor.
Böylece Starbucks, müşterilerinden sürekli bir finansman kaynağı sağlıyor.
[excited] Üstelik şirket, hiç kullanılmayacağı öngörülen kart bakiyelerinden 2026 yılında 222 milyon dolar gelir elde etti.
[surprised] Manhattan'da yaklaşık 175 daire satın almaya yetecek kadar para!
[thoughtfully] Modern kapitalizmde şirketler sadece tüketimimizden değil, tüketme ihtimalimizden bile para kazanabiliyor.
```
Ses: `voice_id` "Turkish Onur" (`creative_list_voices` araması "Onur", kategori cloned) · model `eleven_v4` ·
2 varyasyon/tur, 680 kredi/varyasyon.

## Ses
Kart/bardak/altın olaylarının ritmik hareketi + kare hassasiyetinde sesleri, `docs/yaratici-ilkeler.md` §8'deki
"mekanizmadan doğan tatmin edici hareket" **hipotezinin** örneğidir (izleyici tutmaya etkisi ölçülmedi).
Yalnızca CC0 (`audio/library/`): Kenney Impact/Interface/RPG + Meta naylon gitar. 120 olay; kart oturuşları, servisler,
altın dönüşleri, yığına düşüşler ve pencere yanışları görüntünün kendi olay modellerinden hesaplanır (ses tam o kareye
oturur). Miks: efekt veriyolu dış sesin ~12,6 LU altında, ducking 2,5 dB, +1 dB sabit ana kazanç → −19,2 LUFS, tepe −1,0 dBFS.

## Altyazı (gömülü)
Standart katman (`subtitles.tsx`, veri `script.ts → subs`): her zaman aynı yerde (alt kenar 1500 px), hareketsiz,
en çok iki satır; kömür şerit üzerinde kâğıt rengi sans (kullanıcı seçimi; okunurluk için "kutu yok" kuralına bilinçli
istisna). İlke: dış ses o anda ekranda yazanı aşağı yukarı söylüyorsa o bölümde altyazı yoktur. `script.ts` altyazı ile
ekran metninin aynı karede olmasını derleme anında hata olarak yakalar (çıkış animasyonu dahil).

## Render ve teslim
- Nihai: `KT_BROWSER=<headless chrome> PYTHON=.venv/bin/python npm run film -- bakiye` → 1080×1920, 30 fps, 1100 kare,
  H.264 CRF 16, yuv420p (ara kare JPEG 95; `remotion.config.ts`), AAC 192k → `out/bakiye/bakiye.mp4` (~10 dk render).
- Önizleme: `npx remotion render src/index.ts bakiye out/bakiye/sessiz_onizleme.mp4 --scale=0.5` + `karisim.wav`.
- Yayın dosyası `out/bakiye/bakiye_reels.mp4`: aynı görüntü, ses master'ı
  `aresample=192000,volume=5.4dB,alimiter=limit=0.83:attack=4:release=60:level=false,aresample=48000` → −14,6 LUFS,
  tepe −1,6 dBFS, AAC 256k. `dis_ses.wav`, `efektler.wav` ayrı kanallar (işlemsiz).
- Render çıktıları ve ses klonu kaydı depoya girmez; yeniden üretim için `audio/vo/bakiye-c.mp3` gerekir.
- Caption için kullanıcıya önerilen bağlam: "yaklaşık", 2026 = Starbucks mali yılı, Manhattan = medyan daire fiyatı.

## Dosyalar (yeniden kullanım: `docs/teknik-katalog.md`)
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
