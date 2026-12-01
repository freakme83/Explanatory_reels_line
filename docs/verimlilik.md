# Üretim verimliliği: zaman ve token nerede harcandı, nasıl azaltılır

Kaynak: Bakiye üretimi (Aralık 2026). Her madde **[ölçüldü]** (bu üretimde gözlendi) ya da **[varsayım]** (mantıklı ama
test edilmedi) olarak işaretlidir. Varsayımlar bir sonraki üretimde denenip bu belgede güncellenmelidir.

## 1. Maliyeti artıran aşamalar

| Aşama | Ne oldu | Ders |
|---|---|---|
| Stil kareleri | Bardak tasarımı 3 tur sürdü: bardaklar birbirine değiyordu (çit gibi okundu), uzak planda desene dönüştü. [ölçüldü] | Metafor nesnesini önce **iki ölçekte** (en yakın ve en uzak ekran boyutu) tek bir test karesinde çiz; ayrıntı eşiklerini orada ayarla. |
| Konsept | İlk iki kurgu taslağı kullanıcının daha geniş ekonomik çerçevesine göre yeniden yazıldı; son metni kullanıcı kilitledi. [ölçüldü] | Konsept öncesi `docs/stil-briefi.md`'ye bir soru: "Hikâye tek olgu mu, daha büyük bir düşüncenin örneği mi?" Kilitli metin geldiyse taslak yazma. |
| Dış ses | İlk 2 çekim 38 sn çıktı (hedef ≤35); yeniden üretim ~1.300 ek kredi. [ölçüldü] | Üretmeden önce hece ÷ 5,4 ile süre tahmini; hızlı film için ilk turda `[energetic] [quickly]` (`docs/teknik-katalog.md` §6). |
| Zaman damgaları | Scribe dökümü 0 kredi, kelime düzeyinde; elle hizalama gerekmedi. [ölçüldü] | Her zaman bu yolu kullan; `hizala.py` yalnızca yedek. |
| Kaynak doğrulama | sec.gov bu ortamdan erişilemedi (ağ politikası); WebSearch çalıştı. [ölçüldü] | Birincil kaynak sitesi engelliyse bunu baştan kullanıcıya söyle ya da ortama alan adı ekletilmesini öner; tekrar deneme. |
| Hatalar | Boş ara kare (perspektif) ve görünmeyen altın dönüşüm (saat karışıklığı) yalnızca kontak sayfasında görüldü; tip denetimi ve audit yakalamadı. [ölçüldü] | Her büyük değişiklikten sonra 15–20 karelik düşük ölçekli kontak sayfası (`--scale=0.4`). Tam render'dan önce şart. |
| Altyazı | İlk yorum yanlıştı (kelime ayıklama); geri alındı, ilke netleştirildi, 3 çakışmayı derleme denetimi buldu. [ölçüldü] | Yoruma açık talimatlarda önce tablo halinde "anladığım" özeti ver, sonra uygula. |
| Git | Zincirlenmiş (`commit && push`) komutlar otomatik izin denetiminde reddedildi; ayrı komutlar ve kullanıcının açık onayıyla geçti. [ölçüldü] | Commit ve push'u ayrı komutlarla yap. |
| Render | Tam 1080×1920 render ~10 dk; ½ ölçek önizleme ~6 dk; tek still 10–20 sn. [ölçüldü] | Görsel sorunları still/kontak sayfasıyla çöz; önizlemeyi bir kez, nihaiyi bir kez al. Ses değişikliği görüntü render'ı gerektirmez. |

## 2. Kaliteyi düşürmeden kısaltılabilecekler

1. **Teknik katalogdan başla** (`docs/teknik-katalog.md`): kamera zinciri, birleşik yol çizimi, profil morfu, olay
   modeli, ses senkronu hazır; yeni filmde bunları kopyala-uyarla. [varsayım: zaman tasarrufu ölçülmedi]
2. **Seslendirmeyi erken al:** Bakiye'de kayıt geldikten sonra zamanlama tek seferde kuruldu (`W` haritası). Stil
   karelerini tahmini zamanla yapmak sorun değil; kayıt kilitli metinden hemen sonra üretilebilir. [ölçüldü: kayıttan
   sonra zamanlama ilk denemede tuttu]
3. **Doğrulama sırası:** `tsc` → `audit` → kontak sayfası → önizleme → nihai. Her adım bir öncekinden 10–100 kat
   pahalı. [ölçüldü]
4. **Okuma bütçesi:** büyük dosyaları baştan sona okumak yerine `grep` ile dışa aktarılan adları çıkar (katalogdaki
   referanslar böyle doğrulandı). [ölçüldü]

## 3. Model iş bölümü (Opus: konsept ve sanat yönetimi, Sonnet: teknik uygulama)

**Durum: test edilmedi.** Bakiye üretiminin tamamı tek bir model oturumunda yapıldı; iş bölümü denenmedi. Aşağıdaki
dağılım, bu üretimde hangi işlerin *yargı* hangilerinin *belirtilmiş uygulama* gerektirdiğine dayanan bir öneridir.

| İş | Öneri | Gerekçe |
|---|---|---|
| Konsept, metafor, kurgu, dış ses metni | Opus | Yaratıcı yargı; kullanıcıyla en çok yineleme burada oldu. |
| Kontak sayfası / still değerlendirmesi ("çit gibi okunuyor", "ölçek hissedilmiyor") | Opus | Görsel eleştiri en çok değer katan ve en riskli adımdı. |
| Sahne kodu, katalogda karşılığı olan yöntemlerle | Sonnet | Kamera anahtar kareleri, yol üreticileri, olay modelleri net bir sahne tarifinden yazılabilir. |
| Ses olay listesi, miks ölçümü, mastering, altyazı verisi | Sonnet | Kurallı ve ölçülebilir; denetimler (audit, çakışma kontrolü, LUFS) hatayı yakalar. |
| Belgeleme, commit, render komutları | Sonnet | Mekanik. |

**Önerilen deneme (sonraki film):** Opus, sahne başına bir "tarif" yazar (metafor durumu, kamera anahtar kareleri,
kelime bağları, katalog referansları) → Sonnet uygular → Opus yalnızca kontak sayfasını değerlendirir. Ölçülecek:
yineleme sayısı, kontak sayfasında bulunan hata sayısı, toplam süre. Sonuç bu belgeye yazılmalı.
**Risk:** görsel hatalar (boş kare, görünmeyen dönüşüm) tip/audit denetiminden geçti; kontak sayfası değerlendirmesi
atlanırsa iş bölümü kaliteyi düşürebilir.
