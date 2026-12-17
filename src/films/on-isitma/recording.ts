/**
 * ÖN ISITMA — DIŞ SES KAYDI: ölçülen zamanlar ve film üzerindeki yerleşim
 *
 * Kaynak: audio/vo/on-isitma.mp3 (ElevenLabs "explainer soothing", eleven_v4, tr; 40,28 sn, 44,1 kHz mono).
 * Zamanlar: ElevenLabs'in kelime zaman damgaları (kelimeler.json); cümle sınırları FFmpeg silencedetect
 * duraklamalarıyla örtüşüyor. Kayıt tek parça yerleşir: kesim, germe yok.
 */

/** Kayıttaki cümleler (saniye). */
export const REC = {
  file: 'audio/vo/on-isitma.mp3',
  duration: 40.28,
  sentences: {
    s01: {start: 0.0, end: 7.4, text: 'Demleme suyunuz, siz fark etmeden ikinci bir iş yapıyor: Soğuk ekipmanınızı ısıtıyor ve bunun bir bedeli var.'},
    s02: {start: 7.68, end: 12.4, text: 'Özellikle ilk döküşte seramik, sudan önemli miktarda ısı çekebiliyor.'},
    s03: {start: 12.64, end: 16.4, text: 'Sonraki döküşlerde malzeme ısındıkça bu etki azalıyor.'},
    s04: {start: 16.8, end: 21.12, text: 'Ancak daha düşük sıcaklıkta kahvedeki bileşenler daha yavaş çözünüyor.'},
    s05: {start: 21.52, end: 24.52, text: 'Bu da fincandaki tat dengesini değiştirebiliyor.'},
    s06: {start: 24.8, end: 28.88, text: 'Aynı fiziksel kural diğer demleme ekipmanları için de geçerli.'},
    s07: {start: 28.92, end: 32.72, text: 'Etki, malzemeye ve ekipmanın ağırlığına göre değişiyor.'},
    s08: {start: 33.04, end: 40.32, text: 'Suyunuzun demleme gücünü malzemeyle paylaşmamak için ekipmanınızı, özellikle de ağır seramiği, önden ısıtın!'},
  },
  /** Görsel olaylara bağlanan kelimeler (kelimenin başladığı an). */
  words: {
    ikinci: 2.4,
    soguk: 4.0,
    isitiyor: 5.16,
    bedeli: 6.56,
    ozellikle: 7.68,
    ilk: 8.32,
    seramik: 9.28,
    cekebiliyor: 11.52,
    sonraki: 12.64,
    isindikca: 14.48,
    azaliyor: 15.84,
    ancak: 16.8,
    dusuk: 17.52,
    bilesenler: 19.36,
    yavas: 20.2,
    bu: 21.52,
    fincandaki: 22.0,
    dengesini: 22.88,
    ayni: 24.8,
    diger: 26.24,
    etki: 28.92,
    malzemeye: 29.72,
    agirligina: 31.12,
    suyunuzun: 33.04,
    paylasmamak: 35.04,
    ekipmaniniziEnd: 37.36,
    seramigi: 38.48,
    onden: 39.32,
    end: 40.32,
  },
} as const;

/** Kayıt filmde bu kareden başlar: ilk kare dolu ve okunur, ses 0,4 sn sonra girer. */
export const LEAD = 12;
export const CLIPS = [{id: 'A', rec: [0.0, 40.28], at: LEAD, why: 'Tek parça; hız, nefes ve duraklamalar olduğu gibi.'}] as const;

/** Kayıttaki bir zamanı (sn) filmdeki kareye çevirir. */
export const recToFilm = (t: number) => Math.round(LEAD + t * 30);
