# Teknik katalog: çözülmüş problemler ve yeniden kullanılabilir kod

Amaç: bir ajanın aynı teknik problemi sıfırdan çözmemesi. Her başlık: **yöntem → nerede → tuzaklar**. Yollar repo
köküne göredir. `src/system/` genel ve kararlıdır; `src/films/<film>/` altındakiler **filme özgüdür ama kopyalanıp
uyarlanmak üzere** yazılmıştır (ortak koda taşıma ayrı, onaylı bir refactoring işidir; şimdilik kopyala-uyarla).
Bu belge yalnızca doğrulanmış (onaylı filmlerde çalışmış) yöntemleri içerir.

## 1. Çok sayıda nesneyi verimli çizmek (binlerce öğe)

- **Yöntem:** Aynı stildeki bütün öğelerin yollarını tek bir SVG `d` dizgesinde birleştir (her öğe bir alt yol `M…Z`).
  6–8 bin bardak = birkaç `<path>`; Chrome bunu kare başına rahatça çizer. Kesik çizgi (`strokeDasharray`) her alt
  yolda yeniden başlar, desen bozulmaz. Durumu farklı olan az sayıdaki öğe (servis edilen, altın) ayrı öğe olarak çizilir.
- **Kamera dışını atla:** görünür sütun aralığını kameradan hesapla (perspektif varsa en küçük ölçek katsayısına böl).
- **Ayrıntı düzeyi ekrandaki boyuttan:** kapak < 7 px'te, kılıf < 12 px'te, kesik çizgi < 9 px'te çizilmez; kontur
  kalınlığı ekran genişliğinden türetilir. Opaklıkla katman açıp kapama yok.
- **Nerede:** `src/films/bakiye/wallscene.tsx → WallLayer` (birleştirme + atlama), `src/films/bakiye/cup.ts →
  bodyPath, lidPath, sleevePath, strokeFor, cardPath` (yol üreticileri, ayrıntı eşikleri).
- **Tuzak:** öğeler birbirine değecek kadar sıkı dizilirse yakın planda "çit" gibi okunur; aralarında koyu bir iç
  boşluk (arka yüzey) bırak (Bakiye: sütun aralığı 1,36 × bardak genişliği).

## 2. Kamera, büyük ölçek değişimi, perspektif

- **Dünya → ekran kamerası:** `Cam = {s, fx, fy, sx, sy, p, vx}`: dünya odağı (fx, fy) ekranın (sx, sy) noktasına, s
  ölçeğiyle. **Nerede:** `src/films/bakiye/wall.ts → Cam, toScreen, baseY, kAt`.
- **Anahtar kare zinciri:** kamera bir başlangıç durumu + `{at, dur, to, e}` geçişleri listesidir; her geçiş yalnızca
  verdiği alanları değiştirir, `s` her zaman `lerpScale` (üstel) ile, diğerleri doğrusal. Tek fonksiyon bütün sahneyi
  kesintisiz yönetir. **Nerede:** `src/films/bakiye/wallscene.tsx → KEYS, camAt` (zaman değerleri `script.ts → B`'den).
- **Üstel zum:** `src/system/motion.ts → lerpScale` + `ease.zoom`; 40× gibi büyük oranlarda algısal hız eşit kalır.
- **Hafif perspektif (alttan bakış):** tabandan yukarı çıktıkça `k = 1 / (1 + p·mesafe/1920)` ile ufuk noktasına doğru
  küçültme; duvar izleyicinin üstüne eğilir. Ucuzdur (gerçek 3B yok), dokuyu korur.
- **Tuzak (yaşandı):** perspektif kamera çok yakındayken açılırsa taban ekranın çok altında kalır, her şey aşağı
  çöker ve ara karelerde kadraj boşalır. Perspektifi ayrı bir anahtar karede, zum bitmek üzereyken aç.
- **Izgara geri çekilmesi (karo dünyası):** tek bir `<g transform="translate rotate scale">` ile karo ızgarası;
  kontur kalınlığı `max(3, 2.4/S)` ile ekranda sabit tutulur. **Nerede:** `src/films/bakiye/finale.tsx → finaleCam`.
- **Makro ↔ mikro (iç yapıya dalış):** Kavurma'daki çekirdek LOD deseni: `src/films/kavurma/illustration/Bean.tsx`;
  daire maskesiyle iç sahneye geçiş: `src/films/kola-v60/film-scenes.tsx → diveIris, cellsIris`.

## 3. Morfolojik dönüşüm (bir nesneden diğerine)

- **Profil enterpolasyonu:** iki biçimi aynı parametreyle (yüksekliğe göre yarı genişlik `hw(h)`) tanımla, örnekle
  (160 nokta), `lerp` ile karıştır; renk `mix` ile. Basamaklı silüetler bile pürüzsüz dönüşür.
  **Nerede:** `src/films/bakiye/manhattan.tsx → Skyline` (`morph`, `grow`, `lit`, `water` parametreleri),
  `stackProfile`, `SKYLINE` (One WTC, Empire State, Chrysler, 432 Park profilleri), `ChryslerCrown`.
- **Ayrıntının biçimle birlikte dönüşmesi:** eski biçimin çizgileri incelir (`rimW`), yeni biçimin öğeleri boyutla
  büyür (`ws`) — opaklık yok. Sayı taşıyan ayrıntı (tam 175 pencere) derleme anında doğrulanır (`throw`).
- **Uçuşla devir:** bir sahnedeki öğe (duvardaki altın bardak) ekran koordinatından hedefe (yığının tepesi) yay
  çizerek uçar; boyutu `lerpScale` ile hedef genişliğe büyür ("öne gelir"); hedef, varışlara göre büyür
  (`landedShare`). **Nerede:** `src/films/bakiye/wallscene.tsx → GOLD, goldFlights, landedShare`.
- **Biçim değişimiyle sahne geçişi** (kesme yerine): Kavurma'da fincan yüzeyi → çekirdek; `src/system/transitions/Split.tsx`
  (kadrajı yaran çatlak).

## 4. Dinamik sistemleri görselleştirmek

- **Tohumlu olay listesi + saf durum fonksiyonu:** her sütunun servis ve yükleme olayları `rand(tohum)` ile üretilir;
  `wallAt(f)` herhangi bir karenin durumunu baştan hesaplar (render sırasından bağımsız, deterministik). Oranlar
  yavaş bir sinüsle dalgalanır → sistem canlı ama dengeli ("duvar hiç boşalmaz").
  **Nerede:** `src/films/bakiye/wall.ts → events, wallAt, LIVE_END, settledCount, GoldPick`.
- **Yerçekimi kuyruğu:** alttaki öğe ayrılınca üstündekiler `ease.move` ile bir sıra iner; gelen öğe tepeye oturur,
  kendi ekseninde dönerek (yatay ölçek 1 → 0 → 1) başka bir nesneye dönüşür (kart → bardak).
- **Tuzak (yaşandı):** modelin yerel saati (canlı sistemin başlangıcından) ile film karesi karıştırıldı; altın
  dönüşümler görünmedi. Model içine verilen her zamanı aynı saate çevir (`GOLD_MAP`'teki `- B.liveStart`).
- Hareket izleri: düşen nesnenin arkasında 2–3 kısa mürekkep çizgisi, yalnızca nesne ekranda > 22 px iken
  (`SpeedLines`).

## 5. Kinetik tipografi

- Sistem bileşenleri: `src/system/type.tsx → Line, Lines, Fade, Rich, Digits, maskFor`; zamanlama
  `src/system/timing.ts → textSpan, readHold, FINAL_HOLD`. Maske gerçek harf ölçümünden (`npm run glyphs`).
- **Rakam bloğu deseni** (üç filmde de): `Line role="figure"` (rakam) + `Fade` (birim kelimesi, `type.word`) +
  `Fade` (küçük bağlam, `type.unit`, vurgu renginde). Kompozisyona göre yeri değişir (üst/orta).
- **Nesneye yazılan metin:** sahnenin içinde SVG `<text>` + genişleyen `clipPath` ile "kalemle yazılma"
  (Bakiye: bardağa "Starbucks"). Kamera ile birlikte küçülür. **Nerede:** `src/films/bakiye/wallscene.tsx → SceneWall`
  (`#yaz` kırpması).
- **Gömülü altyazı (standart katman):** `src/films/bakiye/subtitles.tsx` + veri `script.ts → subs`; sabit alt kenar
  1500 px, en çok 2 satır, kömür şerit üzerinde kâğıt rengi sans, hareketsiz. `script.ts` altyazı ile ekran metninin
  (çıkış animasyonunun 14 karesi dahil) çakışmasını **derleme anında hata** olarak yakalar — bu denetim üç çakışmayı
  render'dan önce buldu. Ayrı SRT dosyası için: `npm run srt -- <film>`.

## 6. Dış ses, animasyon ve efekt senkronu

**Doğrulanmış akış (Bakiye):**
1. **Seslendirme:** ElevenLabs MCP `creative_generate_speech`, model `eleven_v4`, kullanıcının klon sesi
   (`creative_list_voices` ile bulunur). Metin kilitliyse kelimeye dokunma; yalnızca seslendirilmeyen yönlendirme
   etiketleri ekle (`[energetic] [quickly]`, `[curious]`, `[excited]`, `[surprised]`, `[thoughtfully]`).
   - Tempo etiketi ölçülebilir fark yarattı: aynı metin etiketsiz ~38,3 sn (5,2 hece/sn), `[energetic] [quickly]` ile
     35,4 sn (5,6 hece/sn). **Süre tahmini:** hece sayısı (Türkçede sesli harf sayısı, `timing.ts → syllables`) ÷
     5,2–5,6 + cümle başına ~0,3 sn. Üretmeden önce bu tahmini yap; hedefe sığmıyorsa tempo etiketiyle başla.
   - Varsayılan 2 varyasyon üretir; her tur ~650–680 kredi (36 sn metin).
2. **Kelime zaman damgaları:** üretilen kaydı `creative_add_flow_asset_node` ile akışa koy, `creative_transcribe_audio`
   (`eleven_scribe_v1`) ile döküm al → her kelimenin başlangıç/bitişi. Bakiye'de **0 kredi** tuttu. Sonucu FFmpeg
   `silencedetect` duraklamalarıyla çapraz doğrula. Yedek (modelsiz): `tools/audio/hizala.py`.
   - Tuzak: döküm kaydın başındaki duraklamayı hece dışı gösterebilir; ilk konuşmayı RMS ile doğrula, sessizlik
     tespitinin ilk satırını yanlış okuma.
3. **Kelime → kare haritası:** `src/films/bakiye/recording.ts → REC.words, W, recToFilm` (W = kelime başlangıç kareleri).
   Bütün sahne zamanları `script.ts → B` içinde `W`'den türetilir; kayıt değişirse yalnızca `REC` güncellenir.
4. **Ses olayları görüntünün kendi modelinden:** efekt kareleri tahmin edilmez, görüntüyü üreten fonksiyonlardan
   hesaplanır: `wall.ts → eventFrames` (kart oturuşu, servis), `wallscene.tsx → goldFlights` (altın dönüşü, yığına
   iniş), `manhattan.tsx`'teki yanma eğrisi (pencere tıkırtıları). `thin(gap, max)` ile seyreltilir.
   **Nerede:** `src/films/bakiye/ses.ts`. Miks: `tools/audio/mix.py` (atağa hizalama, ters çalınanlarda sona hizalama).
5. **Denge ve master:** efekt veriyolu dış sesin ~12 LU altında (ölçüm: `ffmpeg -af ebur128=peak=true`); ducking
   2,5 dB; gerekiyorsa `master_db` ile sabit kazanç. Sosyal medya teslimi için ayrı master (miks dosyalarına dokunmadan):
   `aresample=192000, volume=+X dB, alimiter=limit=0.83:attack=4:release=60:level=false, aresample=48000` →
   Bakiye: −19,2 → −14,6 LUFS, tepe −1,6 dBFS.

## 7. Render ve doğrulama

- **Hızlı kontrol:** `npx remotion still src/index.ts <film> out/<film>/k/X.png --frame=N --scale=0.4` ile 15–20 kare
  + `ffmpeg … tile=` ile tek kontak sayfası. Bu adım Bakiye'de iki hatayı (boş ara kare, görünmeyen altın dönüşüm)
  render'dan önce yakaladı. Kare başına ~10–20 sn.
- **Düşük çözünürlüklü önizleme:** `npx remotion render src/index.ts <film> out.mp4 --scale=0.5` (~6 dk / 1100 kare),
  sesle birleştirme `ffmpeg -c:v copy`. Ses değişince görüntü yeniden render edilmez.
- **Nihai:** `KT_BROWSER=… PYTHON=.venv/bin/python npm run film -- <film>` (denetim + 1080×1920 render ~10 dk + olaylar +
  miks + MP4). Render ayarları `remotion.config.ts`: JPEG 95 ara kare, H.264 CRF 16, yuv420p, eşzamanlılık 4.
- Önceden kurulu tarayıcı: `/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.
- Bir `.tsx` modülünü `npx tsx -e` ile içe aktarırken dışa aktarımlar `default` altında gelebilir (`m.default ?? m`).

## 8. Filme özgü paletler

Sistem belirteçlerini (`src/system/tokens.ts`) değiştirmeden filme özgü palet: `src/films/<film>/palette.ts` (Bakiye:
`pal`), Kola + V60: `src/films/kola-v60/molecules.tsx → palette`. Referans filmler böylece bozulmaz.
