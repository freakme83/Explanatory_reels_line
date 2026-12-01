# Bakiye — üçüncü film

Starbucks'ın ön ödemeli kartlardan doğan iki finansal avantajı: müşterilere borçlu olunan ~1,7 milyar $'lık ürün
(sürekli, faizsiz bir finansman kaynağı) ve hiç kullanılmayacağı öngörülen bakiyelerden yılda 222 milyon $ gelir.
1080×1920, 30 fps, hedef ~30 sn (en çok 35), Türkçe dış ses.
Durum: **adım 3 — üç kritik anın stil kareleri kullanıcı onayında.** Tam animasyon ve render onaydan sonra.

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
Tek sembol: kesik çizgili, markasız, kapaklı boş karton bardak = parası ödenmiş ama henüz yapılmamış ürün. Bardaklar,
koyu orman yeşili bir iç boşlukla ayrılmış dev bir duvar kurar. İki rakam iki ayrı görsel birimdir: 1,7 milyar
duvarın kendisi (bir tarihte bekleyen stok), 222 milyon duvardan ayrılan altın akış (bir yılda biriken gelir);
oranlanmaz, toplanmaz.

| # | Dış ses | Sahne (kamera ve dönüşüm) |
|---|---|---|
| 1 | Tuhaf ama gerçek… 1,7 milyar dolarlık ürün borçlu. | İlk kare: tek boş bardak yakından, kanca okunur. "Starbucks" ile kamera 44× hızla geri çekilir; bardak, kadraja sığmayan duvarın tek tuğlası çıkar, dipte minicik bir insan. "1,7 / milyar dolar" gökyüzüne oturur. |
| 2 | Nasıl mı? | Kamera duvara dalar (yakın plan, duvarın tepesi). |
| 3 | …para yüklüyor. Birileri kahvesini alırken, başkaları yeniden para yüklüyor. | Canlı sistem: gökten altın kartlar yağar, tepeye oturup dönerek boş bardağa dönüşür. Kırbaç kamera dibe iner: bardaklar dolup yeşillenir, düşer; sütunlar yerçekimiyle bir sıra iner. Geri çekilme: yağmur ve servis aynı anda, duvarın üst çizgisi dalgalanır ama duvar hiç boşalmaz. |
| 4 | …sürekli bir finansman kaynağı sağlıyor. | (Geliştirilecek) Duvarın arkasında sürekli dönen para; akış hiç durmaz. |
| 5 | …2026 yılında 222 milyon dolar gelir elde etti. | (Geliştirilecek) Hiç dolmayan bardaklar altına döner, duvardan ayrılıp iç içe altın yığınlar kurar; yıl boyunca biriken sayaç. |
| 6 | Manhattan'da… 175 daire… | Altın bardak yığınları gökdelenlere uzar (One WTC, Empire State, Chrysler, 432 Park); yığının kenar çizgileri kat pencerelerine bölünür, tam 175 pencere yanar, nehirde yansır. |
| 7 | Modern kapitalizmde… tüketme ihtimalimizden bile… | (Geliştirilecek) Kamera Manhattan'dan geri çekilir: şehrin pencereleri kesik çizgili "ihtimallere" döner, Starbucks'ın duvarı çok daha büyük bir ön ödeme ekonomisinin tek parçası olur. |

## Dosyalar
`palette.ts` filme özgü palet · `cup.ts` bardak/kart geometrisi (ekran boyutuna göre ayrıntı düzeyi) · `wall.ts`
duvar modeli ve canlı sistem olayları · `scenes.tsx` üç kritik sahne · `script.ts` geçici (kilitli metin + önizleme
süreleri; zamanlama kayıttan sonra) · `Film.tsx` önizleme.
Stil kareleri: `npx remotion still src/index.ts bakiye out/bakiye/k.png --frame=N` (açılış 0–199, sistem 200–499,
Manhattan 500–719).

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
