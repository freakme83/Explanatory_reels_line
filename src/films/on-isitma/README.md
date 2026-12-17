# Ön ısıtma — üçüncü film (ön prodüksiyon)

Kahve ekipmanını demlemeden önce neden ısıtırız? Hario V60 02 seramik dripper üzerinden ısı transferi → seramiğin
kademeli ısınması → yatak sıcaklığı → ekstraksiyon kinetiği → fincandaki olası fark → genelleme.
1080×1920, 30 fps, dış ses 40,3 sn; film ~42–43 sn (tam metin kullanıcı kararıyla korundu). Durum: **onaylandı** (görüntü, ses ve gömülü altyazı; `npm run film -- on-isitma hepsi`). Teslim: MP4 + ayrı `dis_ses.wav` / `efektler.wav` + altyazı (`npm run srt -- on-isitma`).

Ses: gerçek su dökülmesi ve damlama (Freesound CC0), duvarın ısınması için alçak sıcak doku (döküşler ilerledikçe kısılır),
çözünmede sıcak panel sık/tiz, serin panel seyrek/pes tıkırtı; kapanışta naylon gitar. Miks ölçümü: dış ses −16,8 LUFS,
efekt veriyolu −28,9 LUFS (~12 LU altta), karışım tepesi −1,5 dBFS.

## Konsept
Demleme suyunun ikinci işi: soğuk ekipmanı ısıtmak. Tek V60'ın döküş döküş ısınması izlenir; temsil sistemi V60'ın
kendisi ve kesitleridir. Isı = renk (`illustration/V60.tsx → heat`): düz, kademeli bantlar; ölçek, lejant, °C etiketi
yok (termal kamera / ölçüm izlenimi verilmez). Açılış: dev kesit (stil karesi B).

## Dış ses (onaylı metin, 2026-12-17)
Demleme suyunuz, siz fark etmeden ikinci bir iş yapıyor: Soğuk ekipmanınızı ısıtıyor ve bunun bir bedeli var.
Özellikle ilk döküşte seramik, sudan önemli miktarda ısı çekebiliyor. Sonraki döküşlerde malzeme ısındıkça bu etki azalıyor.
Ancak daha düşük sıcaklıkta kahvedeki bileşenler daha yavaş çözünüyor. Bu da fincandaki tat dengesini değiştirebiliyor.
Aynı fiziksel kural diğer demleme ekipmanları için de geçerli. Etki, malzemeye ve ekipmanın ağırlığına göre değişiyor.
Suyunuzun demleme gücünü malzemeyle paylaşmamak için ekipmanınızı, özellikle de ağır seramiği, önden ısıtın!

Stil kareleri (sırayla): açılış B (dev kesit; A elendi) · aynı duvar 1–2–3. döküş · parçacık (daha
serin / daha sıcak) · fincan: aynı renk, farklı bileşen karışımı · ekipmanlar · porselen ↔ plastik yakın kesit · final
"Önce *ısıtın*.".

## Ses
**Kayıt** `audio/vo/on-isitma.mp3` (kullanıcı onaylı, depoda): 2026-12-17, ElevenLabs, model `eleven_v4`, dil `tr`,
tek çekim; istenen stability 0,56 / similarity 0,78 — çıktı kaydı yalnızca dili listeliyor, bu ayarların uygulandığı
doğrulanamadı. Ölçüm: 40,28 sn, 44,1 kHz mono, −16,8 LUFS, tepe −1,6 dBTP, ~5,4 hece/sn. Kelime zaman damgaları:
`kelimeler.json`.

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
| Fincandaki fark | kahve rengi aynı; yalnızca bileşen karışımı nitel olarak farklı | Batali, Ristenpart, Guinard 2020 | Ölçülmedi; dış ses "değiştirebiliyor" (olasılık) der |
| Plastik ↔ porselen | plastik: ince ve hafif (az toplam kapasite) + düşük iletkenlik (ısı duvara sığ işler) | §3 | Nitel; malzeme katsayıları ölçülmedi. Çağrı bu yüzden "özellikle de ağır seramiği" der |

## Dosyalar
`script.ts` işaret listesi + zamanlama · `recording.ts` dış ses cümleleri ve kelime anları · `kelimeler.json` kelime
zaman damgaları · `Film.tsx` sahneleme + metinler · `scenes.tsx` sahneler · `illustration/V60.tsx` V60 kesiti ve ısı dili.
Parçacık sahnesi Kola + V60'ın molekül dilini (`../kola-v60/molecules.tsx`) kullanır.
