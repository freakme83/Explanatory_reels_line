/**
 * BAKİYE — DIŞ SES KAYDI: kelime zamanları ve film üzerindeki yerleşim
 *
 * Kaynak: audio/vo/bakiye-c.mp3 — ElevenLabs eleven_v4, kullanıcının "Turkish Onur" ses klonu (kullanıcı onaylı).
 * Kişisel ses klonuyla üretildiği için depoya girmez (.gitignore). Metin kilitli (script.ts → SCRIPT); üretimde
 * yalnızca seslendirilmeyen yönlendirme etiketleri eklendi: [energetic] [quickly] / [curious] / [excited] /
 * [surprised] / [thoughtfully]. 4 çekim üretildi; ilk ikisi 38 sn (yavaş) → tempolu ikinci turun ilki (C) seçildi.
 *
 * Zamanlar: ElevenLabs Scribe kelime zaman damgaları; FFmpeg silencedetect duraklamalarıyla çapraz doğrulandı
 * (cümle sınırları 1,03–1,31 · 6,75–7,09 · 7,63–7,91 · 10,53–10,68 · 13,73–13,90 · 17,72–18,04 · 25,14–25,47 ·
 * 29,19–29,60 · 32,83–33,03 sn). Kayıt tek parça, kesimsiz; hız, ton ve nefes korunur.
 */
export const REC = {
  file: 'audio/vo/bakiye-c.mp3',
  duration: 35.6,
  sentences: {
    s1: {start: 0.07, end: 7.08, text: 'Tuhaf ama gerçek: Starbucks, müşterilerine henüz servis etmediği yaklaşık 1,7 milyar dolarlık ürün borçlu.'},
    s2: {start: 7.18, end: 7.94, text: 'Nasıl mı?'},
    s3: {start: 8.13, end: 14.08, text: 'Milyonlarca insan Starbucks kartına para yüklüyor. Birileri kahvesini alırken, başkaları yeniden para yüklüyor.'},
    s4: {start: 14.12, end: 18.01, text: 'Böylece Starbucks, müşterilerinden sürekli bir finansman kaynağı sağlıyor.'},
    s5: {start: 18.08, end: 25.45, text: 'Üstelik şirket, hiç kullanılmayacağı öngörülen kart bakiyelerinden 2026 yılında 222 milyon dolar gelir elde etti.'},
    s6: {start: 25.52, end: 29.56, text: "Manhattan'da yaklaşık 175 daire satın almaya yetecek kadar para!"},
    s7: {start: 29.87, end: 35.4, text: 'Modern kapitalizmde şirketler sadece tüketimimizden değil, tüketme ihtimalimizden bile para kazanabiliyor.'},
  },
  /** Görsel olaylara bağlanan kelimeler (kelimenin başladığı an, sn). */
  words: {
    gercekEnd: 1.16,
    starbucks: 1.36,
    musterilerine: 2.0,
    bir7: 4.4,
    milyar: 4.56,
    borcluEnd: 7.08,
    nasil: 7.18,
    miEnd: 7.94,
    milyonlarca: 8.13,
    kartina: 9.44,
    yukluyor1: 10.08,
    birileri: 10.85,
    kahvesini: 11.28,
    alirken: 11.72,
    baskalari: 12.35,
    yukluyor2: 13.36,
    boylece: 14.12,
    surekli: 15.92,
    finansman: 16.4,
    saglarEnd: 18.01,
    ustelik: 18.08,
    kullanilmayacagi: 19.2,
    ongorulen: 20.0,
    bakiyelerinden: 20.76,
    y2026: 21.6,
    n222: 22.88,
    milyon: 23.09,
    gelir: 24.4,
    ettiEnd: 25.45,
    manhattan: 25.52,
    n175: 26.56,
    daire: 27.36,
    paraEnd: 29.56,
    modern: 29.87,
    tuketimimizden: 31.8,
    degil: 32.6,
    tuketme: 33.09,
    ihtimalimizden: 33.52,
    kazanabiliyor: 34.76,
    end: 35.4,
  },
} as const;

/** Kayıt tek klip: filmin ilk karesinde başlar. */
export const CLIPS = [{id: 'A', rec: [0.0, 35.6] as [number, number], at: 0, why: 'Kesimsiz kayıt; kanca ilk karede.'}] as const;

export const recToFilm = (t: number) => Math.round(t * 30);
export const W = Object.fromEntries(Object.entries(REC.words).map(([k, v]) => [k, recToFilm(v)])) as Record<keyof typeof REC.words, number>;
