# Ön ısıtma — üçüncü film (ön prodüksiyon)

Kahve ekipmanını demlemeden önce neden ısıtırız? Hario V60 02 seramik dripper üzerinden ısı transferi → seramiğin
kademeli ısınması → yatak sıcaklığı → ekstraksiyon kinetiği → fincandaki olası fark → genelleme.
1080×1920, 30 fps, hedef ~28–32 sn (kesin süre kayıttan). Durum: **stil kareleri** (`stil.tsx`, kompozisyon
`on-isitma-stil`); sahne kodu, kayıt ve ses henüz yok.

## Konsept
İki özdeş V60; ısıtılmamış olan, demleme suyunun ısısına ortak olur. Tek temsil sistemi: V60'ın kendisi ve kesitleri.
Isı = renk (`illustration/V60.tsx → heat`): düz, kademeli bantlar; ölçek, lejant, °C etiketi yok (termal kamera / ölçüm
izlenimi verilmez). Kesik çizgi = kağıt üzerinde (teorik), düz çizgi = gerçek demleme.

## Dış ses (kullanıcı metni, 2026-12-17; TTS metninde "V60" geçmez)
Demleme suyunuz, siz fark etmeden ikinci bir iş yapıyor: Soğuk ekipmanınızı ısıtıyor ve bunun bir bedeli var.
Özellikle ilk döküşte seramik, sudan önemli miktarda ısı çekebiliyor. Sonraki döküşlerde malzeme ısındıkça bu etki azalıyor.
Ancak daha düşük sıcaklıkta kahvedeki bileşenler daha yavaş çözünüyor. Bu da fincandaki tat dengesini ciddi şekilde değiştirebiliyor.
Aynı fiziksel kural diğer demleme ekipmanları için de geçerli. Etki, malzemeye ve ekipmanın ağırlığına göre değişiyor.
Suyunuzun demleme gücünü malzemeyle paylaşmamak için ekipmanınızı mutlaka önden ısıtın!

Stil kareleri (sırayla): açılış A (dış görünüş) / açılış B (dev kesit) · aynı duvar 1–2–3. döküş · parçacık (daha
serin / daha sıcak) · fincan: aynı renk, farklı bileşen karışımı · ekipmanlar · porselen ↔ plastik yakın kesit · final
"Önce *ısıtın*.".

## Ses
ElevenLabs "explainer soothing" (Kavurma'nın sesi). Doğrulanan: ses hesapta mevcut, voice_id `tx8cpWYFvgvrMTxcgtOo`,
"generated", Türkçe. **Doğrulanamayan:** Kavurma'daki model ve ayarlar — stability ≈ 56, similarity ≈ 78 yalnızca eski
dosya adından okunmuştur; model hiç kaydedilmemiştir. Bunlar başlangıç değeridir, kesin bilgi değildir; üretimde
kullanılan model ve ayarlar arayüzden/çıktıdan not edilip buraya yazılacak.

## Doğruluk notu
| İfade / görsel | Değer | Kaynak (research.md) | Durum |
|---|---|---|---|
| Gövdenin ısı kapasitesi | ≈ 298 J/°C (350 g × 0,85 J/g·°C) | [1][3] | **Varsayım**: kütle ve özgül ısı ölçülmedi; tüm gövde için teorik |
| 60 g suyun ısı kapasitesi | ≈ 251 J/°C (60 × 4,186) | [2] | Hesap |
| Karşılaştırma | aynı sıcaklık artışı için gövde daha çok enerji ister | [2] | Teorik; gerçek demlemede gövdenin yalnızca bir kısmı etkin ısınır |
| Porselen kademeli ve homojen olmayan ısınır | iç yüzeyden derinliğe bantlar; temas, kaburga, hava boşluğuna göre değişir | §2 Aşama 1–2 | Nitel; bant derinlikleri ölçüm değil |
| Fark döküşlerle küçülür, eşitlenmez | ısıtılmamış/ısıtılmış sıvı rengi yaklaşır ama aynı olmaz | §2 Aşama 2 | Nitel |
| Serin yatakta çözünme yavaşlar | parçacıktan çıkan bileşik az ve yakında | Moroney 2015; Wang & Lim 2021 | Küçük sıcaklık farkının büyüklüğü bilinmiyor |
| Bileşenler farklı kinetiğe sahip olabilir | üç aile (küçük asit/aroma, kafein, iri bileşik) farklı uzaklıkta | Córdoba 2021; Batali 2020 | Ailelerin göreli oranları nitel, ölçüm değil |
| Fincandaki fark | kahve rengi aynı; yalnızca bileşen karışımı nitel olarak farklı | Batali, Ristenpart, Guinard 2020 | Ölçülmedi; dış sesteki "ciddi şekilde" kaynakla desteklenmiyor (bkz. kullanıcıya not) |
| Plastik ↔ porselen | plastik: ince ve hafif (az toplam kapasite) + düşük iletkenlik (ısı duvara sığ işler) | §3 | Nitel; malzeme katsayıları ölçülmedi |
