# AGENTS.md — buradan başla

Bu repo, **kod ile üretilen kısa açıklayıcı dikey videolar** (Instagram Reels / TikTok / Shorts, 1080×1920, 30 fps)
için bir üretim hattıdır. Her video bir "film"dir: Remotion (React + TypeScript) ile kare kare, deterministik çizilir;
dış ses ve ses efektleri ayrı bir Python araç zinciriyle görüntüye kare hassasiyetinde bağlanır.

Onaylanmış referans filmler (örnek olarak okunur; yaratıcı kararları yeni filmlere kural diye taşınmaz):
`src/films/kavurma/` (sakin, makro↔mikro, ~51 sn) · `src/films/kola-v60/` (gerçek görüntü + çizim, ~64 sn) ·
`src/films/bakiye/` (hızlı/dinamik, tek metafor, kesintisiz kamera, gömülü altyazı, ~37 sn).

Belgeler (tekrarsız; yalnızca gerektiğinde okunur): bu dosya = **ne yapılır, hangi sırayla**. `docs/sistem.md` =
**neden ve nasıl** (değişmez ilkeler, dersler). `docs/stil-briefi.md` = tarz soruları (adım 1).
`docs/yaratici-ilkeler.md` = konsept/sanat yönetimi soruları (adım 2–3; zorunlu değil). `docs/teknik-katalog.md` =
çözülmüş teknik problemler ve yeniden kullanılabilir kod (sahne yazmadan önce ilgili başlık). `docs/verimlilik.md` =
zaman/token dersleri. `src/films/<film>/README.md` = filme özgü kayıt (yalnızca o filmle ilgili iş varsa).

## 0. Ortam

Node 20+, FFmpeg, Python 3.10+. Kurulum: `npm ci` ve `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`;
ses adımlarında `PYTHON=.venv/bin/python` verin (ya da bu paketleri sistem Python'una kurun).
Chromium: Remotion kendisi indirir; ya da `KT_BROWSER` ile kurulu bir headless Chrome yolu verin.
Kontrol: `npx tsc --noEmit` ve `npm run audit -- kavurma` hatasız geçmeli.

## 1. İlk iş: kullanıcının tarzını öğren

Yeni bir video istenince önce `docs/stil-briefi.md` sorularını kullanıcıyla kısa bir konuşmada doldur
(konu, hedef kitle, ton, renk/tipografi tercihi, referanslar, dil, ses karakteri, süre beklentisi, kaçınılacaklar).
Kullanıcı "referans filmdeki gibi" derse varsayılan sistemle ilerle. Farklı bir tarz isterse:
- Renk, yazı tipi, tipografi ölçeği → `src/system/tokens.ts` (ve gerekirse `public/fonts/` + `src/system/fonts.ts`).
- Kurallar ve bileşenler (metin maskesi, zamanlama, denetim) aynı kalır; onlar tarzdan bağımsızdır.
- Tokens değişince referans film de değişir; kabul edilebilir — referans kodu git geçmişinde durur.

## 2. Varsayılan üretim akışı (yeniden çalışmayı en aza indiren sıra)

Kullanıcıya **yalnızca kalın** adımlarda sor. Teknik konular (maske, zamanlama, seviye) için onay isteme; ölç ve raporla.

1. **Araştırma + doğruluk notu**: 3–6 temel iddia, kaynaklı, yaklaşık aralıklarla (film klasöründe `README.md`).
2. **Kurgu, hook, dış ses metni** → **kullanıcı onayı.** Hook kitlenin gündelik deneyiminden/merakından kurulur;
   hook'un sorusu filmde gerçekten cevaplanır. Dış ses yazım ilkeleri: `docs/sistem.md` §4. Konsept soruları:
   `docs/yaratici-ilkeler.md` (son bölümdeki kontrol listesi). Kullanıcı metni kilitlediyse kelimeye dokunulmaz.
3. **Açılış**: 2–3 statik alternatif (tam çözünürlük still, render değil) → **kullanıcı seçimi.**
4. **Dış ses kaydı** (kullanıcı verir ya da onayıyla ElevenLabs MCP ile üretilir — kredi harcar; ayrıntı ve süre
   tahmini: `docs/teknik-katalog.md` §6). Kayıt gelmeden zamanlama kesinleşmez. Klon ses kayıtları depoya girmez.
5. **Hizalama**: kelime zaman kodları (öncelik ElevenLabs Scribe dökümü; yoksa
   `$PYTHON tools/audio/hizala.py kayit.mp3 metin.txt`) → `src/films/<film>/recording.ts` (klipler + kelimeler).
6. **İşaret listesi** `script.ts` + `npm run audit -- <film>` + `npm run glyphs -- <film>`. Render yok, saniyeler.
7. **Hedefli stiller**: kritik karelerin tam çözünürlük still'leri ve kırpıntıları
   (`npx remotion still src/index.ts <film> out/<film>/k.png --frame=N`). Sorunlar burada çözülür.
8. **Hareket kontrolü**: 15–20 karelik düşük ölçekli kontak sayfası (`--scale=0.4`) her büyük değişiklikten sonra;
   kullanıcıya gösterilecekse ½ ölçek önizleme (`--scale=0.5`, ses dahil). Nihai render (~10 dk) en sona kalır.
9. **Ses tasarımı**: `src/films/<film>/ses.ts` (olaylar), `audio/library/`'den seçim
   (`$PYTHON tools/audio/ses_incele.py sayfa.png "audio/library/**/*.ogg"`), `npm run film -- <film> ses`.
   Görüntü yeniden render edilmez.
10. **Kullanıcı: izleme ve dinleme onayı** → (istenirse gömülü altyazı: önce 2–3 örnek kare) → nihai render →
   teslim (MP4 + ayrı `dis_ses.wav` / `efektler.wav`; yayın için ayrı ses master'ı), commit.

Ses karakterini dinleyemiyorsan bunu açıkça söyle; ölçümler (spektrogram, RMS) karakteri doğrulayamaz.

## 3. Yeni film nasıl açılır

1. `src/films/<film>/` oluştur: `script.ts` (işaretler + metin + zamanlama; `cues`, `voice`, `spec`, `allText`, `B`
   dışa aktarır), `Film.tsx` (sahneleme), `recording.ts` (kayıt hizalaması), `ses.ts` (ses olayları), `README.md`
   (doğruluk notu, filme özgü kararlar, kaynaklar/atıflar). Kavurma'daki aynı adlı dosyalar şablondur.
2. `src/Root.tsx` içine bir satır ekle: `film('<film>', Bileşen, B.total)`.
3. Önce `docs/teknik-katalog.md`'de benzer problemin çözümü var mı bak; varsa ilgili film dosyasından kopyalayıp uyarla.
   Filme özgü renkler `src/films/<film>/palette.ts`'e (sistem belirteçleri değişmez).
4. Filme özgü illüstrasyonlar `src/films/<film>/illustration/` altına; yalnızca gerçekten genel olan parçalar
   `src/system/` altına taşınır.

## 4. Değişmez kurallar (ayrıntı ve gerekçe: `docs/sistem.md`)

- Ekrandaki her unsur o anda anlatılan bilgiye hizmet eder ve görevi bitince çekilir. Kalıcı künye/marka yazısı,
  kategori, ayırıcı çizgi, sayfa numarası, HUD, sürekli gösterge yok. Aynı anda tek metin, tek fikir. (`audit` denetler.)
- Açıklayıcı film, hareketli carousel değil: kompozisyon ve ölçek sahneye göre serbestçe değişir; hareket bilgi taşır.
- İlk kare boş olmaz; okunabilirlik önce gelir; italik ölçülü (metin başına ≤ 1 kelime).
- Yapay zekâ klişesi yok (kıvrımlı duman, parlayan parçacık, glow/gradyan/kart, jenerik whoosh/bip).
- Önce dış ses, sonra animasyon zamanlaması; onaylı kaydın hızı/nefesi korunur (germe, kompresyon, reverb yok).
- Ses değiştiği için görüntü yeniden render edilmez; video süresi konuya göre belirlenir, sabit hedefe zorlanmaz.
- **Lisans:** depoya yalnızca CC0 ses girer (`audio/library/`). Atıf gerektiren sesler `audio/external/` içinde yerel
  kalır (git yok sayar), kaynağı `audio/external/KAYNAKLAR.md`'ye yazılır; yayında atıf zorunludur.
- Repoya kişisel bilgi, sır/anahtar, render çıktısı (`out/`), `node_modules` girmez.

## 5. Komutlar

```bash
npm run studio                         # canlı önizleme (tarayıcı)
npm run audit -- <film>                # işaret listesi denetimi
npm run why -- <film> <kare>           # o karede ne var ve neden
npm run glyphs -- <film>               # gerçek harf sınırları ölçümü + satır sığma kontrolü
npm run film -- <film> [goruntu|ses|hepsi]   # sessiz görüntü / ses miksi / ikisi → out/<film>/<film>.mp4
npm run srt -- <film>                  # ayrı altyazı (SRT), dış ses satırlarından → out/<film>/<film>.srt
$PYTHON tools/audio/hizala.py kayit.mp3 metin.txt        # modelsiz dış ses hizalaması
$PYTHON tools/audio/ses_incele.py sayfa.png "audio/library/**/*.ogg"   # efekt ön eleme
```

Referans filmi yeniden üretmek: `audio/external/` içine çatlama kaydını koyun (`audio/external/KAYNAKLAR.md`),
sonra `npm run film -- kavurma`.
